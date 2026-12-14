import assert from "node:assert/strict";
import test from "node:test";
import worker from "../src/index.ts";

const endpoint = "https://worker.example/contact";
const origin = "https://bestdev.co.il";
const ip = "2001:db8::42";
const siteverify = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const resend = "https://api.resend.com/emails";
const form = {
  name: "Alex Smith",
  email: "alex+jobs@example.org",
  subject: "Architecture position",
  message: "Hello Simon,\n\nCould we arrange a call?",
  website: "",
  token: "visitor-token",
  submissionId: "3fb51393-6268-46c4-a56a-450666f2d4db",
};

function setup(t) {
  const calls = [];
  const keys = [];
  const env = {
    TURNSTILE_SECRET_KEY: "turnstile-test-value",
    RESEND_API_KEY: "resend-test-value",
    CONTACT_FROM: "Portfolio <contact@example.org>",
    CONTACT_TO: "owner@example.org",
    CONTACT_RATE_LIMIT: {
      async limit({ key }) {
        keys.push(key);
        return { success: true };
      },
    },
  };
  const providers = {
    [siteverify]: () =>
      Response.json({
        success: true,
        hostname: "bestdev.co.il",
        action: "contact",
      }),
    [resend]: () => Response.json({ id: "accepted-by-provider" }),
  };
  t.mock.method(globalThis, "fetch", async (url, init) => {
    calls.push({
      url,
      ...init,
      headers: new Headers(init.headers),
      body: JSON.parse(init.body),
    });
    return providers[url]();
  });
  function send(data = {}, options = {}) {
    const { url = endpoint, method = "POST", headers, body } = options;
    const request = new Request(url, {
      method,
      headers: {
        Origin: origin,
        "Content-Type": "application/json; charset=utf-8",
        "CF-Connecting-IP": ip,
        "X-Forwarded-For": "192.0.2.1",
        ...headers,
      },
      ...(method === "POST" && {
        body: body === undefined ? JSON.stringify({ ...form, ...data }) : body,
        duplex: "half",
      }),
    });
    return worker.fetch(request, env);
  }
  return { calls, keys, env, providers, send };
}

async function check(response, status, error, allowed = origin) {
  assert.equal(response.status, status);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.equal(response.headers.get("Vary"), "Origin");
  assert.equal(response.headers.get("Access-Control-Allow-Origin"), allowed);
  assert.equal(response.headers.get("Access-Control-Allow-Credentials"), null);
  if (status !== 204) {
    assert.deepEqual(
      await response.json(),
      error ? { ok: false, error } : { ok: true },
    );
  }
}

test("preflight grants POST and Content-Type only to the two site origins", async (t) => {
  const { send, calls, keys } = setup(t);
  for (const allowed of [origin, "https://www.bestdev.co.il"]) {
    const response = await send(
      {},
      {
        method: "OPTIONS",
        headers: {
          Origin: allowed,
          "Access-Control-Request-Method": "POST",
          "Access-Control-Request-Headers": "content-type",
        },
      },
    );
    await check(response, 204, null, allowed);
    assert.equal(response.headers.get("Access-Control-Allow-Methods"), "POST");
    assert.equal(
      response.headers.get("Access-Control-Allow-Headers"),
      "Content-Type",
    );
  }
  for (const headers of [
    { "Access-Control-Request-Method": "DELETE" },
    { "Access-Control-Request-Headers": "Content-Type, Authorization" },
  ]) {
    await check(
      await send({}, { method: "OPTIONS", headers }),
      403,
      "validation",
    );
  }
  assert.deepEqual(keys, []);
  assert.deepEqual(calls, []);
});

test("rejects other origins, protocols, routes, methods and media types", async (t) => {
  const { send, calls, keys } = setup(t);
  for (const method of ["OPTIONS", "POST"]) {
    for (const Origin of [
      "",
      "null",
      "http://bestdev.co.il",
      "https://bestdev.co.il.example",
      origin + ":8443",
    ]) {
      await check(
        await send({}, { method, headers: { Origin } }),
        403,
        "validation",
        null,
      );
    }
  }
  for (const url of ["http://worker.example/contact", endpoint + "/other"]) {
    await check(await send({}, { url }), 404, "validation", null);
  }
  const get = await send({}, { method: "GET" });
  await check(get, 405, "validation");
  assert.equal(get.headers.get("Allow"), "POST, OPTIONS");
  await check(
    await send({}, { headers: { "Content-Type": "text/plain" } }),
    415,
    "validation",
  );
  assert.deepEqual(keys, []);
  assert.deepEqual(calls, []);
});

test("checks the edge IP, verifies before sending and sends only plain text to fixed addresses", async (t) => {
  const { send, calls, env, keys } = setup(t);
  const message = "Hello Simon,\r\n\r\n<b>Details</b>\nתודה";
  await check(
    await send({
      name: "  Alex Smith ",
      subject: " Architecture position  ",
      message,
      from: "forged@example.org",
      to: "attacker@example.org",
      bcc: "list@example.org",
      html: "<b>Unexpected</b>",
    }),
    200,
  );
  assert.deepEqual(keys, [ip]);
  assert.deepEqual(
    calls.map((call) => call.url),
    [siteverify, resend],
  );
  for (const call of calls) {
    assert.equal(call.method, "POST");
    assert.equal(call.redirect, "manual");
    assert.equal(call.headers.get("Content-Type"), "application/json");
    assert.ok(call.signal instanceof AbortSignal);
  }
  assert.deepEqual(calls[0].body, {
    secret: env.TURNSTILE_SECRET_KEY,
    response: form.token,
    remoteip: ip,
  });
  assert.equal(calls[0].headers.get("Authorization"), null);
  assert.deepEqual(calls[1].body, {
    from: env.CONTACT_FROM,
    to: [env.CONTACT_TO],
    reply_to: form.email,
    subject: "[Portfolio] " + form.subject,
    text: form.name + " <" + form.email + ">\n\n" + message,
  });
  assert.equal(
    calls[1].headers.get("Authorization"),
    "Bearer " + env.RESEND_API_KEY,
  );
  assert.equal(
    calls[1].headers.get("Idempotency-Key"),
    "portfolio-contact/" + form.submissionId,
  );
});

test("www submissions require their own hostname and keep the same mail key across fresh tokens", async (t) => {
  const { send, calls, providers } = setup(t);
  const host = "https://www.bestdev.co.il";
  const options = { headers: { Origin: host } };
  await check(await send({}, options), 403, "verification", host);
  providers[siteverify] = () =>
    Response.json({
      success: true,
      hostname: "www.bestdev.co.il",
      action: "contact",
    });
  await check(await send({}, options), 200, null, host);
  await check(
    await send(
      { token: "new-token", submissionId: form.submissionId.toUpperCase() },
      options,
    ),
    200,
    null,
    host,
  );
  assert.deepEqual(
    calls.map((call) => call.url),
    [siteverify, siteverify, resend, siteverify, resend],
  );
  assert.equal(
    calls[2].headers.get("Idempotency-Key"),
    calls[4].headers.get("Idempotency-Key"),
  );
  assert.deepEqual(calls[2].body, calls[4].body);
});

test("rejects malformed bodies, missing fields, honeypot entries and header injection before verification", async (t) => {
  const { send, calls } = setup(t);
  for (const body of [
    null,
    "",
    "{",
    "null",
    "[]",
    "123",
    new Uint8Array([0xff]),
  ]) {
    await check(await send({}, { body }), 400, "validation");
  }
  for (const field of [
    "name",
    "email",
    "subject",
    "message",
    "submissionId",
    "website",
  ]) {
    for (const value of [undefined, null, false, 2, {}, [], "  "]) {
      await check(await send({ [field]: value }), 400, "validation");
    }
  }
  for (const invalid of [
    { website: "https://example.org" },
    { name: "a".repeat(121) },
    { subject: "a".repeat(201) },
    { message: "a".repeat(5001) },
    { message: "invalid\u0000message" },
    { email: "a".repeat(245) + "@example.org" },
    { email: "alex@example.org,other@example.org" },
    { email: "Alex <alex@example.org>" },
    { email: "a..b@example.org" },
    { email: "alex@-bad-domain.org" },
    { email: "alex@example.org\r\nBcc: other@example.org" },
    { name: "Alex\n" },
    { subject: "New role\rBcc: other@example.org" },
    { subject: "New role\u2028Reply-To: other@example.org" },
    { submissionId: "invalid" },
    { submissionId: form.submissionId + "\n" },
  ]) {
    await check(await send(invalid), 400, "validation");
  }
  assert.deepEqual(calls, []);
});

test("accepts maximum form lengths and UTF-8 split between chunks", async (t) => {
  const { send, calls } = setup(t);
  const message = "文".repeat(5000);
  const bytes = new TextEncoder().encode(
    JSON.stringify({
      ...form,
      message,
      name: "x".repeat(120),
      subject: "s".repeat(200),
      email:
        "a".repeat(64) +
        "@" +
        ("b".repeat(62) + ".").repeat(2) +
        "c".repeat(63),
      token: "t".repeat(2048),
    }),
  );
  const body = new ReadableStream({
    start(controller) {
      const split = bytes.indexOf(0xe6) + 1;
      controller.enqueue(bytes.slice(0, split));
      controller.enqueue(bytes.slice(split));
      controller.close();
    },
  });
  await check(await send({}, { body }), 200);
  assert.ok(calls[1].body.text.endsWith(message));
});

test("rejects oversized bodies even without an accurate Content-Length and cancels the stream", async (t) => {
  const { send, calls } = setup(t);
  await check(
    await send({}, { headers: { "Content-Length": "100000" } }),
    413,
    "validation",
  );
  for (const headers of [{}, { "Content-Length": "12" }]) {
    let cancelled = false;
    const body = new ReadableStream({
      pull(controller) {
        controller.enqueue(new Uint8Array(8192));
      },
      cancel() {
        cancelled = true;
      },
    });
    await check(await send({}, { headers, body }), 413, "validation");
    assert.equal(cancelled, true);
  }
  assert.deepEqual(calls, []);
});

test("missing bindings, missing edge IP and failed rate limits cannot reach either provider", async (t) => {
  const { env, send, calls } = setup(t);
  for (const key of Object.keys(env)) {
    const previous = env[key];
    delete env[key];
    await check(await send(), 503, "unavailable");
    env[key] = previous;
  }
  await check(
    await send({}, { headers: { "CF-Connecting-IP": "" } }),
    503,
    "unavailable",
  );
  env.CONTACT_RATE_LIMIT.limit = async () => ({ success: false });
  await check(await send(), 429, "rate_limited");
  env.CONTACT_RATE_LIMIT.limit = async () => ({});
  await check(await send(), 503, "unavailable");
  env.CONTACT_RATE_LIMIT.limit = async () => {
    throw new Error("sensitive");
  };
  await check(await send(), 503, "unavailable");
  assert.deepEqual(calls, []);
});

test("requires a valid token, exact Turnstile success, action and hostname", async (t) => {
  const { send, calls, providers } = setup(t);
  for (const token of [null, undefined, "", " ", "t".repeat(2049), 123]) {
    await check(await send({ token }), 403, "verification");
  }
  assert.deepEqual(calls, []);
  for (const result of [
    { success: false, "error-codes": ["timeout-or-duplicate"] },
    { success: true },
    { success: "true", action: "contact", hostname: "bestdev.co.il" },
    { success: true, action: "login", hostname: "bestdev.co.il" },
    { success: true, action: "contact", hostname: "www.bestdev.co.il" },
    { success: true, action: "contact", hostname: "other.example" },
  ]) {
    providers[siteverify] = () => Response.json(result);
    await check(await send(), 403, "verification");
  }
  assert.ok(calls.every((call) => call.url === siteverify));
});

test("provider failures return generic errors without exposing messages, keys or upstream diagnostics", async (t) => {
  const { send, env, providers, calls } = setup(t);
  for (const url of [siteverify, resend]) {
    const previous = providers[url];
    for (const outcome of [
      () => {
        throw new Error(env.RESEND_API_KEY);
      },
      () =>
        Response.json(
          { message: form.email, key: env.TURNSTILE_SECRET_KEY },
          { status: 401 },
        ),
      () => Response.redirect("https://other.example/", 307),
      () => new Response("gateway error", { status: 502 }),
      () => new Response("invalid JSON"),
      () => Response.json(null),
    ]) {
      providers[url] = outcome;
      await check(await send(), 503, "unavailable");
    }
    if (url === siteverify)
      assert.ok(calls.every((call) => call.url === siteverify));
    providers[url] = previous;
  }
  for (const receipt of [{}, { id: "" }, { id: false }]) {
    providers[resend] = () => Response.json(receipt);
    await check(await send(), 503, "unavailable");
  }
});
