# Simon Stirling’s portfolio

The profile leads with Lead Solution Architect, Integration Architect and .NET Software Architect roles. The homepage pairs production outcomes with the relevant case studies. Customer discovery, implementation, support and team leadership appear alongside hands-on engineering experience.

The portfolio at [bestdev.co.il](https://bestdev.co.il/) uses React 19, TypeScript and Vite 8. The homepage links directly to a two-page CV and lets visitors explore all five independent demos. Projects contains 11 case studies, the demos and a link to the mobile app catalogue. GitHub Pages serves pre-rendered routes and existing hash links still resolve.

## Portfolio refresh, 13 December 2026

The homepage leads with the enterprise data platform and its bilingual query service, followed by the inspection platform consolidation, the Zendesk to Jira migration and the contact centre assistant. The C# sample links directly to the independent ASP.NET Core implementation. The Azure volume figures come from a single 2025 log. The AWS release covers five commissioned sites. Its evaluation count includes follow-up requests. The separate 22% handling-time improvement compares two four-week windows. Customer examples are anonymised.

The portrait is an AI-assisted edit of Simon’s original public photograph. The desktop and mobile WebP files and the social preview use the same blue-shirt portrait. Case artwork is illustrative. The demo previews are screenshots of working applications. To change the featured work, update the first three entries in `src/app/data/case-studies.json` and re-run the build. Case covers default to WebP under `public/images/` and can specify a different path with `image`. Each case has a diagram or chart in `ProductionDiagram.tsx`. The data platform has a dedicated interactive diagram in `PlatformDiagram.tsx`. The build and live checks verify the published artwork and CV against the local files.

The public CV has a Markdown source beside the PDF in `public/media/`. The optional renderer in `scripts/render-public-cv.py` documents its dependencies. Run it after updating the Markdown and inspect both pages before deployment. Normal builds copy the checked-in PDF to all public CV addresses in `src/app/data/public-cv.json` to keep existing links current.

## Mobile apps

[Mobile apps](https://bestdev.co.il/apps/) lists Math For Maya and links to its Google Play listing. Its original [app website](https://bestdev.co.il/apps/math-for-maya/), [privacy policy](https://bestdev.co.il/apps/math-for-maya/privacy/), [data safety](https://bestdev.co.il/apps/math-for-maya/data-safety/), [support](https://bestdev.co.il/apps/math-for-maya/support/) and [terms](https://bestdev.co.il/apps/math-for-maya/terms/) are restored under `public/apps/math-for-maya/`, including their original screenshots and styling. These independent static pages contain no executable scripts or portfolio analytics. The build checks their exact copied files and links, and includes all five pages in the sitemap. See [recovery sources and validation](docs/MOBILE_APPS_RECOVERY.md).

## Delivery case studies and recent writing

Each `/case-studies/:caseId` page explains the customer problem, Simon's responsibility, constraints, architecture/delivery approach, decisions, outcome and scope. Homepage cards link directly to their case rather than the collection. `src/app/data/case-study-details.json` extends the existing case records without adding unverified clients, scale, products or numerical improvements. Production and proof-of-concept stages remain explicit.

Seven articles dated 11 November 2026 cover webhook retries, retrieval evaluation, constraint-led presales decisions, delivery handovers, AI tool approvals, reviewed data corrections and production readiness. They use the independent projects' implementation records and linked primary technical guidance. Hypothetical examples and demo limits remain explicit. The homepage features selected writing by topic. A December article covers estimating device integrations. The journal contains 39 articles and preserves earlier titles, URLs and dates.

All five project cards and pages have real application screenshots. Integration Lab also has a 100-second narrated walkthrough with English WebVTT captions and a visible transcript. It uses actual screenshots of the public synthetic sandbox and a clearly labelled synthetic voice. Video loads on request. See [refresh sources, media workflow and verification](docs/PORTFOLIO_REFRESH.md).

## Standalone project pages

| Project page                                                              | Independent demo                                                  | Source repository                                                                              |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| [Knowledge Lab](https://bestdev.co.il/projects/knowledge-lab)           | [knowledge.bestdev.co.il](https://knowledge.bestdev.co.il/)       | [knowledge-assistant-lab](https://github.com/Simonsbs/knowledge-assistant-lab)                 |
| [Integration Lab](https://bestdev.co.il/projects/integration-lab)       | [integration.bestdev.co.il](https://integration.bestdev.co.il/)   | [integration-reliability-lab](https://github.com/Simonsbs/integration-reliability-lab)         |
| [Presales Workbench](https://bestdev.co.il/projects/presales-workbench) | [presales.bestdev.co.il](https://presales.bestdev.co.il/)         | [presales-solution-workbench](https://github.com/Simonsbs/presales-solution-workbench)         |
| [Traceability Lab](https://bestdev.co.il/projects/traceability-lab)     | [traceability.bestdev.co.il](https://traceability.bestdev.co.il/) | [manufacturing-traceability-demo](https://github.com/Simonsbs/manufacturing-traceability-demo) |
| [Workflow Lab](https://bestdev.co.il/projects/workflow-lab)             | [workflow.bestdev.co.il](https://workflow.bestdev.co.il/)         | [mcp-workflow-demo](https://github.com/Simonsbs/mcp-workflow-demo)                             |

Each page explains the goal, four capabilities, a five-step usage guide, design decisions, recorded validation and scope. A whiteboard-style SVG diagram has two illustrated flow paths, moving packets, timed progression, pause/restart/manual stepping, keyboard-selectable component notes, fit/detail views and a readable step list. Reduced-motion preference disables autoplay and packets while retaining manual navigation. The diagram illustrates the implemented architecture; it does not make live requests to the demo or represent live telemetry.

`src/app/data/standalone-projects.json` is the shared content and graph source for all five pages. Every claim is bounded by the project's README and validation documents. Knowledge Lab's public evidence mode and optional local Ollama path are shown separately; demo role switching and manual MCP bearer capabilities remain explicitly labelled.

## Local development

Requires Node.js 22.12 or newer. Use npm for this version of the site.

```powershell
npm ci
npm run dev
```

Open the local address printed by Vite, normally `http://127.0.0.1:5174/`. `npm start` is an alias for the development server. Port 5173 is reserved for the separate Knowledge Lab project.

```powershell
npm run check    # TypeScript, content integrity and local asset checks
npm run build    # Checks and production output in dist/
npm run preview  # Local preview of the production build
```

## Source and content

- `src/main.tsx` is the entry point. The active application, routes, components and stylesheet live in `src/app/`.
- `src/app/data/portfolio.ts` contains profile details, expertise, experience and featured cases.
- `src/app/data/projects.json` and `certificates.json` contain the migrated project and credential records.
- `src/app/data/case-studies.json` contains source-checked professional delivery examples. Production systems and the RAG proof of concept are labelled separately.
- `src/app/data/professional-development.json` adds AI, cloud and security learning from the CV project. Missing dates and credential links remain unset.
- The homepage, experience, work-rights statement and downloadable public CV are aligned with the confirmed CV-project evidence. Keep application-specific records and contact details outside the public site.
- Mad-AI-Libs, Business Cards and C.R.U.D Connect are archived from featured content. C.R.U.D Connect failed DNS resolution during the 11 November review; its historical metadata remains locally available without a featured live link.
- `public/blogs/blogs.json` and its existing HTML files remain the article sources. `scripts/content.mjs` generates the article index, excerpts, reading times and timezone independent dates before development, checks and builds.
- Images, CV files and certificate PDFs remain in `public/`. Existing privacy and terms text is preserved in `src/app/data/`.
- The original Create React App source is retained outside `src/app/` for reference and is excluded from the new build. The application uses the validated `package-lock.json`. The superseded Yarn lock is preserved locally and in Git history; it is ignored in the current npm-only source release.

## Knowledge assistant and evaluation lab

The first roadmap demonstrator is an independent application at [knowledge.bestdev.co.il](https://knowledge.bestdev.co.il/), available publicly without sign-in. Its [source repository](https://github.com/Simonsbs/knowledge-assistant-lab) and local checkout at `D:\Projects\knowledge-assistant-lab` contain its frontend, synthetic corpus, Python/LangChain adapter, tests and deployment. Homepage and Projects cards link to its dedicated portfolio page and separately to its live demo and repository. The old `/#/labs/knowledge` route redirects to the project page.

The public lab uses exact source quotations in browser evidence mode. Local Ollama inference is opt-in from its own checkout using `npm run dev:local`. Its [live validation](https://github.com/Simonsbs/knowledge-assistant-lab/blob/main/docs/validation/knowledge-lab-live.md) records 68/68 pipeline cases, 46/46 generated-answer checks and seven expected context rejections using Qwen3 8B. The two original retrieval abstentions are fixed. All accepted answers have a source-by-source agent review. Simon accepted version 1 on agent validation; human review was not performed or claimed. Lab implementation and validation commands live entirely in that project.

## Contact form

The [contact form](https://bestdev.co.il/contact/) uses a managed Cloudflare Turnstile widget and a separate [Cloudflare Worker](contact-worker/) at `https://contact.bestdev.co.il/contact`. The Worker validates the fields, limits repeated submissions, and checks the token, hostname and action with Siteverify before calling Resend. The recipient and sender are fixed. Reply goes to the visitor. Failed submissions preserve the form, and unchanged retries reuse the same Resend idempotency key. Success requires a Resend message ID.

The public site key and API address live in `src/app/data/contact.ts`. Never put private keys in Vite variables, Git, or Pages. The Worker expects encrypted `TURNSTILE_SECRET_KEY` and `RESEND_API_KEY` bindings. Use a sending-only key scoped to the verified sender domain. The DNS-only CNAME records at `rsend` and `send` and the DKIM TXT record at `resend._domainkey` handle sending separately from incoming email.

- Run `npm run test:contact` at the repository root for the Worker type check and mocked provider tests. Run `npm test` inside `contact-worker` after `npm ci` to exercise the compiled Worker with intercepted outbound requests in Cloudflare’s local runtime. Localhost previews use Cloudflare’s test widget and post to a local mock at `/contact`. They cannot send production email.
- To update the Worker, run `npm ci` in `contact-worker`, select the Cloudflare account owning bestdev.co.il, then run `npm run deploy -- --dry-run`. For first deployment or rotation, provide both bindings using `npm run deploy -- --secrets-file <private-json-path>` from private storage outside the checkout. For code updates with existing secrets, use `npm run deploy` in that directory.
- Verify that the live endpoint rejects missing and invalid tokens. Publish the site separately from the repository root. For a delivery test, submit one labelled message with approval and confirm delivery in Resend. A successful response means Resend accepted the message.

Article discussions still use the existing Utterances repository and article slug, and load when the visitor chooses “Load discussion”. Fonts are served locally.

## Deployment

`npm run build` checks types, existing content/assets and all five project/graph definitions, then builds `dist/` and validates its entry, assets, custom domain and source-fingerprinted showcase manifest. `npm run deploy` rebuilds and publishes that output to the existing `master` artifact branch with `.nojekyll`. Source belongs on `main`; Windows/Linux CI validate builds and dependency audits. Publication does not change DNS, domain SSL or any of the five independent applications.

After GitHub Pages completes deployment, `npm run verify:live` checks HTTPS, published assets, the exact `showcase.json` fingerprint, every article's content hash, the retained public CV, and all five live demo/repository destinations. Browser validation exercises the actual hash routes and controls. See [showcase validation](docs/SHOWCASE_VALIDATION.md).
