# Google Analytics

The portfolio uses the existing BestDev account (`246342707`), BestDev - New GA4 property (`401867113`), web stream `5982180699`, and measurement ID `G-F7P8P9HM2R`. On 13 December 2026 we confirmed the property, stream, website URL (`https://bestdev.co.il`) and measurement ID in Analytics administration. The live site loads the same measurement ID. In an isolated Chrome visit on that date, the site made no Analytics request before consent. After opt-in, [GA4 Realtime](https://analytics.google.com/analytics/web/#/a246342707p401867113/realtime/overview) showed the matching privacy page title, one page view and a scroll.

The Vite application uses `src/app/analytics.ts`. The consent controls live in `src/app/components/AnalyticsConsent.tsx`. The old Create React App template in `public/index.html` is inactive.

## Consent and environments

- On first visit, the choice appears inline below the homepage highlights or in the footer on other pages. It never overlays the CV link or page content.
- The Google tag loads only after a visitor chooses **Allow**. A visit without a choice or with **Reject** produces no Analytics events. A crawler that ignores the consent prompt may report a missing tag.
- The browser saves the preference in local storage under `bestdev-analytics-consent-v1`. Visitors can change it in **Analytics settings** in the footer. Tabs on the same origin listen for changes and recheck the choice when restored from the browser's back/forward cache.
- Withdrawal sets Google's property opt-out flag, denies analytics storage and clears first-party GA cookies. A subsequent opt-in starts with the current page and drops the previous session's referrer.
- Advertising storage, advertising user data and advertising personalisation remain denied. The tag disables Google signals and ad personalisation signals using [Google's privacy settings](https://developers.google.com/tag-platform/security/guides/privacy).
- Collection is limited to `bestdev.co.il` and `www.bestdev.co.il`. Local development and preview hosts never load the production tag, even after opt-in.
- Page locations keep only supported UTM keys and campaign labels. External referrers lose queries and fragments. Contact-form events use a fixed method and discard additional input fields.

This integration measures the portfolio and clicks through to its demos. It does not install tracking inside the separate demo applications.

## Page views and events

`PageMeta` records one manual `page_view` after updating the title. Its route key prevents repeated effects from double-counting, and previous-page URLs are carried as referrers. Search/filter query changes and trailing-slash changes on the same route do not add views. Returning through browser history from a different page creates the appropriate new view. The tag uses Google's `arguments` command queue format and [manual pageview configuration](https://developers.google.com/analytics/devguides/collection/ga4/views) with `send_page_view: false`. The web stream also disables automatic browser-history page views to avoid duplicate events.

Enhanced measurement keeps scrolls, outbound clicks, video engagement and file downloads enabled. Automatic site-search and form-interaction collection are disabled. Google-side redaction covers email addresses and the query keys `email`, `name`, `phone`, `message`, `subject`, `token`, `access_token`, `code`, `password`, `q`, `search` and `analytics_debug`.

| Event | Trigger | Meaning and limits |
| --- | --- | --- |
| `page_view` | Initial accepted page or completed route change | Actual page title and sanitised location/referrer. |
| `cv_download` | Primary or middle click on a public CV link | Records intent. The browser may still cancel the download. |
| `demo_open` | Link to one of the five current demo hosts | Project name and host, without query values or session credentials. |
| `contact_click` | Email or telephone link | Method only, without the destination email address or phone number. |
| `generate_lead` | The contact service accepts the form submission | Only the method `contact_form` describes the submission. Acceptance does not establish inbox delivery. |

## Verification

`npm run test:analytics` checks consent defaults, saved choices, rejection and revocation, clean re-entry, one initial view, route/back navigation, titles, referrers, query filtering, localhost exclusion, contact-form privacy and middle-click handling. It uses a fake browser and never contacts Google. The production build runs these tests alongside the content, asset and SEO checks.

For isolated browser checks, serve the built website and the current Google tag from local files at their normal URLs using browser request interception. Block external traffic, intercept Analytics requests, and mock the contact service. Confirm that only the expected events are generated and that search strings and form contents are absent. This checks the browser integration without adding test visits to the property.

For an authorised live test, use `?analytics_debug=1` on the public portfolio and choose **Allow**. The flag enables GA4 DebugView and is excluded from the reported page location. Check network responses and the event in the correct property's DebugView or Realtime report. A browser request alone cannot establish that the property processed the event. A live contact-form submission is unnecessary.
