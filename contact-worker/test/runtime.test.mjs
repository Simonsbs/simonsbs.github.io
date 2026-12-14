import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Miniflare, Response } from "miniflare";

const build = new URL(
  "../.cloudflare/output/v1/workers/default/",
  import.meta.url,
);
const config = JSON.parse(
  readFileSync(new URL("worker.config.json", build), "utf8"),
);
const mainModule = config.manifest.mainModule;
const contents = readFileSync(new URL("bundle/" + mainModule, build), "utf8");

test("the compiled Worker verifies before sending and enforces the edge limit", async (t) => {
  const verify = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
  const send = "https://api.resend.com/emails";
  const outbound = [];
  async function intercept(request) {
    const body = await request.json();
    outbound.push(request.url);
    if (request.url === verify) {
      return Response.json({
        success: body.response === "mock-valid",
        action: "contact",
        hostname: "bestdev.co.il",
      });
    }
    assert.equal(request.url, send);
    assert.equal(body.reply_to, "visitor@example.com");
    assert.deepEqual(body.to, [config.env.CONTACT_TO.value]);
    return Response.json({ id: "mock-receipt" });
  }

  // Run the built module in workerd. Intercept all subrequests before the network.
  const mf = new Miniflare({
    cf: false,
    workers: [
      {
        config: {
          ...config,
          env: {
            ...config.env,
            TURNSTILE_SECRET_KEY: { type: "text", value: "test-only" },
            RESEND_API_KEY: { type: "text", value: "test-only" },
          },
          manifest: {
            mainModule,
            modules: { [mainModule]: { type: "esm", contents } },
          },
        },
        dev: { outboundService: { type: "fetcher", handler: intercept } },
      },
    ],
  });
  t.after(() => mf.dispose());

  const endpoint = "https://contact.bestdev.co.il/contact";
  const headers = {
    Origin: "https://bestdev.co.il",
    "Content-Type": "application/json",
    "CF-Connecting-IP": "192.0.2.3",
  };
  async function post(token, status) {
    const response = await mf.dispatchFetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify({
        name: "Visitor",
        email: "visitor@example.com",
        subject: "Local check",
        message: "Runtime test",
        website: "",
        token,
        submissionId: crypto.randomUUID(),
      }),
    });
    assert.equal(response.status, status);
    assert.equal((await response.json()).ok, status === 200);
  }
  assert.equal(
    (await mf.dispatchFetch(endpoint, { method: "OPTIONS", headers })).status,
    204,
  );
  await post("", 403);
  await post("mock-invalid", 403);
  await post("mock-valid", 200);
  await post("mock-invalid", 403);
  await post("mock-invalid", 403);
  await post("mock-valid", 429);
  assert.deepEqual(outbound, [verify, verify, send, verify, verify]);
});
