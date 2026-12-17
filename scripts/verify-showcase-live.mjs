import publicCV from "../src/app/data/public-cv.json" with { type: "json" };
import apps from "../src/app/data/mobile-apps.json" with { type: "json" };
import assert from "node:assert/strict";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
const origin = new URL(process.argv[2] ?? "https://bestdev.co.il").origin;
const expected = JSON.parse(await readFile("public/showcase.json", "utf8")),
  results = [];
async function get(url) {
  const r = await fetch(url, { redirect: "error" });
  assert.equal(r.status, 200, url);
  return r;
}
const html = await (await get(origin + "/")).text();
assert.match(html, /Simon Stirling/);
results.push("Public portfolio HTTPS");
const manifest = await (await get(origin + "/showcase.json")).json();
assert.deepEqual(manifest, expected);
results.push("Exact five-project source fingerprint and links");
for (const match of html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)) {
  const r = await get(origin + match[1]);
  assert.ok((await r.arrayBuffer()).byteLength > 0);
}
results.push("Published application and styles");
// A legacy Worker can return HTTP 200 with outdated pages instead of the published files.
for (const app of apps) {
  const assets = await readdir("public" + app.path + "assets");
  const files = [
    ...app.pages,
    ...assets.map((name) => app.path + "assets/" + name),
  ];
  for (const path of files) {
    const file = path.endsWith("/") ? path + "index.html" : path;
    const local = await readFile("public" + file);
    const live = Buffer.from(await (await get(origin + path)).arrayBuffer());
    const digest = (bytes) =>
      createHash("sha256")
        .update(
          /\.(html|css)$/.test(file)
            ? bytes.toString("utf8").replace(/\r\n/g, "\n")
            : bytes,
        )
        .digest("hex");
    assert.equal(digest(live), digest(local), "Outdated app file at " + path);
  }
  results.push(`${app.name} matches all ${files.length} published files`);
}
await Promise.all(
  [publicCV.pdf, ...publicCV.aliases].map(async (url) => {
    let target = origin + encodeURI(url);
    if (url !== publicCV.pdf && origin === "https://bestdev.co.il") {
      const redirect = await fetch(target, { redirect: "manual" });
      assert.equal(
        redirect.status,
        301,
        "Expected a permanent redirect at " + url,
      );
      assert.equal(redirect.headers.get("location"), origin + publicCV.pdf);
      await redirect.body?.cancel();
      target = origin + publicCV.pdf;
    }
    const response = await get(target);
    assert.match(
      response.headers.get("content-type") ?? "",
      /^application\/pdf\b/i,
    );
    assert.equal(
      createHash("sha256")
        .update(new Uint8Array(await response.arrayBuffer()))
        .digest("hex"),
      manifest.publicCvSha256,
      "Outdated CV at " + url,
    );
  }),
);
results.push(
  "Current CV and " + publicCV.aliases.length + " verified historic links",
);
for (const p of manifest.projects) {
  await get(p.live);
  const repo = await (
    await get(
      "https://api.github.com/repos/" + new URL(p.repository).pathname.slice(1),
    )
  ).json();
  assert.equal(repo.private, false);
  results.push(p.id + ": public demo and repository");
}
for (const asset of manifest.media) {
  const response = await get(origin + asset.path);
  assert.equal(
    createHash("sha256")
      .update(new Uint8Array(await response.arrayBuffer()))
      .digest("hex"),
    asset.sha256,
    `Published media mismatch: ${asset.path}`,
  );
}
results.push(
  "Exact portrait, case artwork, screenshots, narrated MP4 and captions",
);
for (const article of manifest.articles) {
  // Buffer decoding retains legacy UTF-8 BOMs, matching readFile in the build check.
  const html = Buffer.from(
    await (await get(origin + article.content)).arrayBuffer(),
  ).toString("utf8");
  assert.equal(
    createHash("sha256").update(html.replace(/\r\n/g, "\n")).digest("hex"),
    article.sha256,
    `Published article mismatch: ${article.content}`,
  );
}
results.push(
  `Exact published content for all ${manifest.articles.length} articles`,
);
const report = {
  at: new Date().toISOString(),
  origin,
  passed: results.length,
  results,
  sourceFingerprint: manifest.sourceFingerprint,
};
await mkdir("artifacts/portfolio-validation", { recursive: true });
await writeFile(
  "artifacts/portfolio-validation/live.json",
  JSON.stringify(report, null, 2),
);
console.log(JSON.stringify(report, null, 2));
