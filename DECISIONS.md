# Decisions and trade-offs

[Architecture](ARCHITECTURE.md) · [Test guide](TESTING.md) · [AI review notes](AI_USAGE.md)

## Why lighting

A customer looking for a reading lamp might start with a room, a finish or a product category. Lumen supports each route. For example, choosing Reading corner in the room guide or searching for `reading corner` leads to Lido. The photograph shows how it fits beside a chair, and the enquiry carries the same product ID to sales.

That choice also shaped the data model. The catalogue stores finish, suggested placement and optional room copy alongside each product. When the design changes, React can present those fields differently. A future product provider will need to supply or map them.

## Product assumptions

The brief uses “top rated” in two different contexts. On Home, the owner explicitly picks five products. In a category, customers need a ranking among comparable products. These rules can change independently.

| Question | Decision | Consequence |
|---|---|---|
| Who picks the home five? | The owner edits five distinct IDs in [selection.json](api/selection.json). | Order is intentional. Missing or repeated picks fail startup. Editing the file and rebuilding replaces an admin UI for this demo. |
| How many category leaders? | Highlight two, sorted by rating descending and then ID ascending. | Each four-lamp category also has two other products. Price sorting keeps the original badges. |
| What counts as a match? | Trim whitespace and compare case-insensitive substrings in display name, description, finish and placement. The display name includes category and “lamp”. | Search is global. It replaces a selected category. The API rejects blank queries and simultaneous category and search filters. There is no fuzzy matching. |
| What does a product cost? | Show fictional USD prices and ratings. | Photos illustrate the products. There is no checkout, stock reservation or pricing integration. |
| What does sales need? | A name, email address and selected product. A message is optional. | The customer supplies a product ID. The server looks up the title, chooses the recipient and sets the reply address. |
| When is an enquiry successful? | Wait for SMTP acceptance before returning 204. Mailpit is the local sales inbox. | The reviewer can check the actual message. A timeout can be ambiguous. Retrying after acceptance can duplicate an email. |

All five required flows have implementations. The main simplifications are a local product source, file-based curation and a local SMTP destination. The room guide, sorting, enlarged photos and shortlist are optional discovery features. If time is tight, the room guide and shortlist are the first cuts. Removing them leaves the core browse-to-enquiry path intact.

## Keeping the design small

| Choice | Benefit now | Cost accepted |
|---|---|---|
| One application serving React and the API | One origin, one app image and one local start command. | A UI release also rebuilds the application image. Normal URL navigation reloads the page. |
| Twelve local records and bundled WebP photos | Stable fixtures and reproducible search results without an external account. Fake Store was optional. | Changes require a rebuild. The product model assumes local image paths. |
| Plain CSS and React context | Brand changes stay in the presentation layer. A single shared preference needs little state management. | The shortlist is local to a browser origin and cannot follow the user across devices. |
| Explicit function arguments | The two dependencies are visible in `createApp(source, notify)`. Tests can substitute a sender. | The entry point wires them manually. A container framework would add little for two dependencies. |
| In-memory list and synchronous email | The demo needs no database, cache service, queue, worker or additional credentials. | It has no durable enquiry history, guaranteed retry or cross-request deduplication. |

## Where the design would change

The three changes anticipated in the brief have different costs.

| Change | First edit | Compatibility check |
|---|---|---|
| Replace the product source | Implement [ProductSource](api/catalogue.ts), validate and map the remote response, then inject it in [main.ts](api/main.ts). | Preserve stable IDs for picks and saved lights. [Product](shared/contracts.ts) assumes local WebP paths and editorial fields. Decide how to source those before switching. A remote list call per detail view would be expensive. Introduce lookup by ID and paginated queries when needed. |
| Replace the visual design | Start with [style.css](web/style.css), [shared UI](web/ui.tsx) and the relevant React components. | Keep category membership, price sorting, keyboard access, alt text and form error states intact. Product rules stay in the API. |
| Replace SMTP | Supply another [NotifySales](api/app.ts) implementation in [main.ts](api/main.ts). | Resolve on provider acceptance and reject on failure. Keep the reply address and product identity. Verify failures with a fake sender and successful delivery against a provider sandbox. |

## Maintenance risks

- **View state.** [main.tsx](web/main.tsx) and [Catalogue.tsx](web/Catalogue.tsx) both interpret page flags. Before adding a new browsing mode, derive a single page mode from the URL and pass it down.
- **Enquiry workflow.** The route currently validates, resolves and sends. A second entry point would justify a shared application function. A durable submission requirement would justify persist-before-send, an idempotency key, a worker and an explicit pending state.
- **Public deployment.** The demo has a per-process rate limiter, bounded JSON requests and plain-text email. A public deployment would need authenticated delivery, transport security, appropriate abuse controls, observability without contact data, and an agreed retention policy. No AWS infrastructure is provisioned.

## With another day

1. Exercise a clean checkout, time the reviewer setup and repeat the [SMTP outage drill](TESTING.md#real-smtp-outage-drill). Record any mismatch between the UI and inbox.
2. Check the five flows with a keyboard, a narrow screen and WebKit. Correct the first interaction that obscures a product or blocks an enquiry.
3. Use a second product adapter with different IDs and missing images to test the mapping assumptions before committing to a live feed.
