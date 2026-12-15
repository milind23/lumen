# Decisions and assumptions

## What does top rated mean?

The owner chooses five home products. IDs in curated define that order even when a higher-rated product exists. Categories feature the highest rating, break ties by lower ID and list the rest once. A catalogue change that removes a curated ID requires updating the list and its test. There is no admin UI.

Search is global, trimmed, case-insensitive substring matching across name, description or category. Empty queries are invalid. Prices are USD. A name and email are required, with an optional message.

## Design and trade-offs

- A single deployable service keeps setup short. URL query parameters support bookmarks and back navigation at the cost of page reloads.
- Nine original lamp records and local SVG illustrations keep results deterministic. Fake Store is optional in the brief. The client requests all product metadata from Express. Static artwork comes from the same server.
- ProductSource is a port. The JSON adapter validates records. To switch providers, map remote fields into Product, handle timeouts and revisit local image paths and curated IDs. At larger scale replace full list reads with provider queries and pagination.
- The pure select function implements ranking and search. Dependency injection lets HTTP tests use the same rules without an SMTP connection. NotifySales is a function port, with Nodemailer as its adapter. No generic repository hierarchy or service container is needed.
- SMTP acceptance triggers success. Mailpit is the local sales inbox. There is no guarantee of external delivery. A timeout after acceptance can lead to duplicate mail on retry. No contact database is retained by the app.
- Plain CSS keeps styling separate without a utility framework. Form validation is shared. The server limits request size and enquiry frequency per IP. This in-memory limiter is for one instance.

## Another day

First automate the browser-to-Mailpit flow and check keyboard navigation and small screens. Before public deployment, configure TLS, authenticated SMTP, abuse controls and retention. Add durable enquiry storage with idempotency and delivery tracking if lost or repeated enquiries become unacceptable.
