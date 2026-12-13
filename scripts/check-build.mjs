import publicCV from "../src/app/data/public-cv.json" with { type: "json" };
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { createHash } from "node:crypto";
import "./check-mobile-apps.mjs";
const html = await readFile("dist/index.html", "utf8"),
  manifest = JSON.parse(await readFile("dist/showcase.json", "utf8"));
assert.match(html, /Simon Stirling/);
assert.equal(manifest.projectCount, 5);
assert.equal((await readFile("dist/CNAME", "utf8")).trim(), "bestdev.co.il");
for (const asset of html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g))
  await access("dist" + asset[1]);
assert.equal(
  await readFile("dist/showcase.json", "utf8"),
  await readFile("public/showcase.json", "utf8"),
);
const pdf = await readFile("dist" + publicCV.pdf);
assert.equal(
  createHash("sha256").update(pdf).digest("hex"),
  manifest.publicCvSha256,
);
assert.ok(html.includes('href="' + publicCV.pdf + '"'));
for (const url of publicCV.aliases) {
  assert.deepEqual(await readFile("dist" + url), pdf, "Outdated CV at " + url);
}
assert.match(await readFile("dist/.gitattributes", "utf8"), /\*\.pdf binary/);
for (const asset of manifest.media) {
  assert.equal(
    createHash("sha256")
      .update(await readFile("dist" + asset.path))
      .digest("hex"),
    asset.sha256,
    `Media bytes changed during build: ${asset.path}`,
  );
}
assert.deepEqual(manifest.featuredArticles, manifest.articles.slice(0, 3));
assert.equal(
  manifest.articles.length,
  JSON.parse(await readFile("src/app/data/articles.json", "utf8")).length,
);
for (const article of manifest.articles) {
  assert.equal(
    createHash("sha256")
      .update(
        (await readFile("dist" + article.content, "utf8")).replace(
          /\r\n/g,
          "\n",
        ),
      )
      .digest("hex"),
    article.sha256,
    `Article content changed during build: ${article.content}`,
  );
}
const caseStudies = JSON.parse(
  await readFile("src/app/data/case-studies.json", "utf8"),
);
assert.deepEqual(
  manifest.caseStudies.map((study) => study.id),
  caseStudies.map((study) => study.id),
);
for (const study of caseStudies) {
  const page = await readFile(
    `dist/case-studies/${study.id}/index.html`,
    "utf8",
  );
  const image = study.image ?? `/images/${study.id}.webp`;
  assert.ok(page.includes(`src="${image}"`), study.id);
  if (caseStudies.indexOf(study) < 3 || study.id === "inspection-ai") {
    assert.ok(html.includes(`href="/case-studies/${study.id}/"`));
    assert.ok(html.includes(`src="${image}"`));
  }
  assert.match(page, /class="production-diagram(?: [^"]*)?"/, study.id);
  if (study.id === "inspection-ai") {
    assert.ok(
      html.includes('class="platform-feature"') &&
        html.includes("Enterprise Data Platform"),
    );
    assert.equal((page.match(/class="platform-node"/g) ?? []).length, 8);
    for (const term of [
      "Bronze",
      "Silver",
      "Gold",
      "Amazon Athena",
      "Amazon Bedrock",
      "AWS Glue",
      "Apache Iceberg",
      "Amazon S3",
    ]) {
      assert.ok(
        page.includes(term),
        "Missing platform stage or technology: " + term,
      );
    }
  }
}
assert.ok(html.includes("Lead Solution") && html.includes("Architect"));
assert.ok(html.includes('src="/images/simon-stirling.webp"'));
console.log(
  "PASS: production entry, fingerprinted five-project manifest, CSS/JS assets, CNAME and public CV.",
);
