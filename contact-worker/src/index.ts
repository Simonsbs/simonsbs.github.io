type Env = {
  TURNSTILE_SECRET_KEY: string;
  RESEND_API_KEY: string;
  CONTACT_FROM: string;
  CONTACT_TO: string;
  CONTACT_RATE_LIMIT: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
};

type Failure = "validation" | "verification" | "rate_limited" | "unavailable";

const origins = new Set(["https://bestdev.co.il", "https://www.bestdev.co.il"]);
const maxBodyBytes = 32 * 1024;
const uuid =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const controlCharacters = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]/;
const messageControls = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/;

function singleLine(value: unknown, maxLength: number): value is string {
  return (
    typeof value === "string" &&
    value.length <= maxLength &&
    !controlCharacters.test(value) &&
    value.trim().length > 0
  );
}

function mailbox(value: string) {
  const [local, domain, ...extra] = value.split("@");
  if (!local || !domain || extra.length || local.length > 64) return false;
  if (
    !/^[A-Za-z0-9.!#$%&'*+/=?^_\x60{|}~-]+$/.test(local) ||
    local.startsWith(".") ||
    local.endsWith(".") ||
    local.includes("..")
  )
    return false;
  const labels = domain.split(".");
  return (
    labels.length > 1 &&
    labels.every((label) =>
      /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/.test(label),
    )
  );
}

// Content-Length may be absent or smaller than the actual streamed body.
async function readBody(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const bytes = new Uint8Array(maxBodyBytes);
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value.byteLength > maxBodyBytes - length) {
        await reader.cancel();
        return undefined;
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
    const text = new TextDecoder("utf-8", { fatal: true }).decode(
      bytes.subarray(0, length),
    );
    return JSON.parse(text);
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function contactDetails(body: unknown) {
  if (!isObject(body) || body.website !== "") return null;
  const { name, email, subject, message, submissionId } = body;
  if (
    !singleLine(name, 120) ||
    !singleLine(subject, 200) ||
    !singleLine(email, 254) ||
    !mailbox(email.trim()) ||
    typeof message !== "string" ||
    message.length > 5000 ||
    !message.trim() ||
    messageControls.test(message) ||
    typeof submissionId !== "string" ||
    !uuid.test(submissionId)
  )
    return null;
  return {
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
    submissionId: submissionId.toLowerCase(),
    token: body.token,
  };
}

async function postJson(
  url: string,
  body: object,
  headers: Record<string, string> = {},
) {
  const response = await fetch(url, {
    method: "POST",
    // Workers supports manual redirects. Reject every non-2xx response below.
    redirect: "manual",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error("Upstream request failed");
  const result: unknown = await response.json();
  if (!isObject(result)) throw new Error("Invalid upstream response");
  return result;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const origin = request.headers.get("Origin");
    const headers = new Headers({
      "Cache-Control": "no-store",
      Vary: "Origin",
    });
    const fail = (status: number, error: Failure) =>
      Response.json({ ok: false, error }, { status, headers });
    const unavailable = () => fail(503, "unavailable");
    const url = new URL(request.url);
    if (url.protocol !== "https:" || url.pathname !== "/contact") {
      return fail(404, "validation");
    }
    if (!origin || !origins.has(origin)) return fail(403, "validation");
    headers.set("Access-Control-Allow-Origin", origin);
    if (request.method === "OPTIONS") {
      const method = request.headers.get("Access-Control-Request-Method");
      const requested = request.headers.get("Access-Control-Request-Headers");
      if (
        (method && method !== "POST") ||
        (requested && requested.trim().toLowerCase() !== "content-type")
      ) {
        return fail(403, "validation");
      }
      headers.set("Access-Control-Allow-Methods", "POST");
      headers.set("Access-Control-Allow-Headers", "Content-Type");
      return new Response(null, { status: 204, headers });
    }
    if (request.method !== "POST") {
      headers.set("Allow", "POST, OPTIONS");
      return fail(405, "validation");
    }
    const type = request.headers
      .get("Content-Type")
      ?.split(";")[0]
      .trim()
      .toLowerCase();
    if (type !== "application/json") return fail(415, "validation");
    if (Number(request.headers.get("Content-Length")) > maxBodyBytes) {
      return fail(413, "validation");
    }

    try {
      const ip = request.headers.get("CF-Connecting-IP");
      if (
        !ip ||
        !singleLine(env.TURNSTILE_SECRET_KEY, 512) ||
        !singleLine(env.RESEND_API_KEY, 512) ||
        !singleLine(env.CONTACT_FROM, 512) ||
        !singleLine(env.CONTACT_TO, 254) ||
        !mailbox(env.CONTACT_TO)
      ) {
        return unavailable();
      }
      const limit = await env.CONTACT_RATE_LIMIT.limit({ key: ip });
      if (limit.success === false) return fail(429, "rate_limited");
      if (limit.success !== true) return unavailable();

      const body = await readBody(request);
      if (body === undefined) return fail(413, "validation");
      const contact = contactDetails(body);
      if (!contact) return fail(400, "validation");
      if (!singleLine(contact.token, 2048)) return fail(403, "verification");

      const check = await postJson(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          secret: env.TURNSTILE_SECRET_KEY,
          response: contact.token,
          remoteip: ip,
        },
      );
      if (
        check.success !== true ||
        check.hostname !== new URL(origin).hostname ||
        check.action !== "contact"
      )
        return fail(403, "verification");

      const receipt = await postJson(
        "https://api.resend.com/emails",
        {
          from: env.CONTACT_FROM,
          to: [env.CONTACT_TO],
          reply_to: contact.email,
          subject: "[Portfolio] " + contact.subject,
          text: contact.name + " <" + contact.email + ">\n\n" + contact.message,
        },
        {
          Authorization: "Bearer " + env.RESEND_API_KEY,
          "Idempotency-Key": "portfolio-contact/" + contact.submissionId,
        },
      );
      if (typeof receipt.id !== "string" || !receipt.id.trim())
        return unavailable();
      return Response.json({ ok: true }, { headers });
    } catch {
      return unavailable();
    }
  },
};
