# Lumen · Acceptance checklist

Start with the five required flows. A locally running app confirms startup. An enquiry passes only when the thank-you message and the matching sales email are both present. Record actual results against the version you intend to submit.

## Setup

Use the directory containing compose.yaml. If an older Lumen is running, use `docker compose stop` from its folder first. Start Docker Desktop on macOS, then run the following command in the new project.

```sh
docker compose up --build
```

Open the [catalogue](http://localhost:3000) and [Mailpit](http://localhost:8025). Use fictitious contact details. The default recipient is sales@lumen.test. Mailpit captures these messages locally.

## Required acceptance flows

| ID | Action | Expected result |
|---|---|---|
| H1 | Open Home and count only the Featured lights grid. | Exactly five distinct tiles in order — Sola, Bell, Arc, Fold and Halo. The large photograph may repeat a featured product. |
| C1 | Click Table. | Only Orbit, Sola, Fold and Kumo appear in that order. Only Orbit and Sola have Top rated badges. |
| C2 | Click Floor. | Arc and Reed lead with badges. Pillar and Lido follow once each. |
| C3 | Click Pendant. | Halo and Bell lead with badges. Pearl and Dew follow once each. |
| S1 | On Pendant, search for `  MuShRoOm  ` using the magnifying glass. | Global search returns only Sola. The old category and unrelated home picks disappear. |
| S2 | Search for `pendant`, then `Arc floor lamp` using Enter. | Four pendants, then Arc alone. Check that each result includes matching text. |
| S3 | Search for `zz-no-light`. Click Browse all lights. | No matching products, clear recovery link, then all 12 distinct lamps. |
| D1 | Click Arc from a tile. Refresh that product URL. | Product 4, floor lamp, $380 USD, 4.9, polished brass, matching photo, description and Enquire button. The same detail survives refresh. |
| D2 | Open [a missing product](http://localhost:3000/?product=999) and click Return home. | Product unavailable, no enquiry form and a working route back to the five picks. |
| E1 | Search for Sola, open the tile and click Enquire. Enter Sam Lee, sam@example.org and a unique message such as Lumen review 001. Submit once. | Only after successful submission, a thank-you message replaces the form. Find exactly one matching message in Mailpit. |
| E2 | Inspect the email from E1. | To sales@lumen.test, From catalogue@lumen.test, Reply-To sam@example.org, subject Product enquiry #1 — Sola. The body identifies Sola Table Lamp (#1), the name, email and exact message. |
| E3 | Reopen the product. Submit once with no optional message. | Thank-you message and one email containing the default text “No additional message.” |

## Failure paths worth demonstrating

| ID | Action | Expected result |
|---|---|---|
| F1 | Submit an empty form, spaces for name or an invalid email. | Correctable validation, no success and no email. Blank searches also stay on the current page. |
| F2 | Use a slow connection and click Send enquiry twice on the same form. | Pending state disables the form. Only one request while pending. This does not guarantee deduplication across separate retries. |
| F3 | Follow the outage drill below. | No false success. Form values survive the outage and the retry succeeds. |
| F4 | Review the API tests for unknown IDs, forged recipient, oversized JSON, malformed JSON, field limits and rate limiting. | Missing products return 404. Invalid input returns 400, oversized bodies 413 and the eleventh request in a minute 429. Rejected requests never send mail. |
| F5 | Review the missing or repeated featured ID tests. | The selection fails validation, preventing a short or duplicated featured list. |

### Real SMTP outage drill

Keep the app running. Use a second terminal in the same folder. This temporarily pauses the local inbox. It does not remove the container.

1. Run `docker compose stop inbox`.
2. Submit a new enquiry for Arc with a unique message. Expect an error and a preserved draft. Do not reload the page.
3. Run `docker compose start inbox` and wait for [Mailpit](http://localhost:8025) to open.
4. Check for the unique message before retrying. For this stopped-inbox scenario it should be absent.
5. Click Send enquiry once. Check for thank-you and one matching Arc email.

## Design and interaction checks

| Area | What to verify |
|---|---|
| Identity and hero | The pendant mark appears in the header, footer and browser tab. Next and Previous cycle Arc, Sola and Halo, wrapping at either end. The price, finish and linked product follow the photo. |
| Room guide | Bedside opens Orbit, Reading corner opens Lido, and Entrance hall opens Pearl. The image, description and destination change together. |
| Shortlist | Save Sola and Arc with their hearts. The count becomes two. Reload, open Saved lights and remove both. Check the empty state. Use the same browser and hostname throughout. |
| Sorting | On All lighting, lowest price puts Fold first and highest price puts Arc first. On Table, sort by price. Orbit and Sola keep their badges. |
| Additional search fields | Search for polished brass and reading corner separately. Expect Arc and Lido respectively. |
| Photo viewer | Open a detail photo and close using the close control or Escape. Keyboard focus should return to the opener. |
| Accessibility and layouts | At 390px and desktop widths check for clipped text, overlap, horizontal scrolling, contrast and touch targets. Tab through search, products, save controls and enquiry fields. Check reduced motion. |
| Data boundary | Inspect the browser Network panel. Product requests use the local /api/products routes. Photos and fonts are local. No external product account or key is required. |

## Optional automated checks

Use Node 24 and npm in another terminal. Unit and component checks use injected senders. The browser suite requires the new Compose stack already running and one Chromium download.

```sh
npm ci
npm run check
npm test
npx playwright install chromium
npm run test:browser
```

- The 21 Vitest cases cover API rules, validation, mail composition, pending, failure and retry behaviour, display and saving.
- The 9 Playwright scenarios cover the live catalogue, all categories, search, navigation, mobile saving and a complete enquiry. One case submits a synthetic email to the local inbox and looks it up by a unique marker. It leaves existing mail intact. A separate error case simulates HTTP 503. Use the manual outage drill for the actual stopped service.
- The browser suite connects to 127.0.0.1 on ports 3000 and 8025. If you override SALES_EMAIL for Compose, export the same value in the test terminal. Use the provided local setup with no external mail relay.
- Failure screenshots go to test-results. To watch a local browser run, use `npm run test:browser -- --headed`. For the separate frontend production build use `npm run build`.
- On macOS, Chrome or Safari manual review is useful in addition to the included Chromium coverage.

## Record before submitting

- [ ] Record the commit, browser and actual fresh setup time. Target under ten minutes.
- [ ] Record results for H1 through E3 and the real SMTP outage drill.
- [ ] Record type check, automated results, failures, corrections and reruns.
- [ ] Update AI_USAGE.md with actual planning, building, testing and review time.
- [ ] Confirm the repository is accessible to reviewers and the feature PR into main is open.
