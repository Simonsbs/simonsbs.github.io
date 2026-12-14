import assert from "node:assert/strict";
import { contactEndpoint, turnstileSiteKey } from "../src/app/data/contact.ts";

assert.equal(contactEndpoint, "https://contact.bestdev.co.il/contact");
assert.match(
  turnstileSiteKey,
  /^0x[\w-]{20,}$/,
  "Set the production Turnstile public site key before publishing the contact form.",
);
