import { bindings, defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
  worker: {
    name: "bestdev-contact",
    compatibilityDate: "2026-12-03",
    entrypoint,
    domains: ["contact.bestdev.co.il"],
    workersDev: false,
    previewUrls: false,
    env: {
      CONTACT_FROM: bindings.text("BestDev portfolio <contact@bestdev.co.il>"),
      CONTACT_TO: bindings.text("simonsbs@gmail.com"),
      TURNSTILE_SECRET_KEY: bindings.secret(),
      RESEND_API_KEY: bindings.secret(),
      CONTACT_RATE_LIMIT: bindings.rateLimit({
        namespace: "618413",
        simple: { limit: 5, period: 60 },
      }),
    },
  },
});
