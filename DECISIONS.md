# Product and engineering decisions

## What does “top rated” mean?

The home page reflects the owner’s explicit choice. Five distinct product IDs in api/selection.json determine the order. The local adapter checks for invalid selections before serving requests. The spotlight cycles manually through wide photographs of selected lamps, each linked to its detail page. The five grid tiles remain visible independently of that control.

On a category page the two highest numeric ratings earn a label. Lower IDs break ties. Each of the three categories has four products, so there are also two additional options. Search is global, trimmed and case-insensitive. A literal substring in the display name (including the category and word “lamp”) or in the description, finish or suggested placement counts. Empty searches are invalid. Prices are in USD and the inventory is fictional.

## Design boundaries

- The brief allows a substitute for Fake Store. A local fixture makes review predictable. Twelve lamps provide three recognisable categories and a consistent visual identity. Small WebP tiles, larger detail shots and three wide images are served locally. Manual spotlight controls avoid automatic motion. Plain CSS centralises the type, colour and layout decisions.
- Express serves static files and the API in one container. The client fetches all product records via the API. Standard links make results bookmarkable and keep browser navigation simple. The trade-off is a document load on navigation.
- ProductSource represents a list provider. The local adapter validates the JSON. The select function implements search and ranking independently of Express. To change providers, inject an adapter that maps remote records into Product, reconcile the featured IDs and make an explicit decision about image hosting. At larger scale replace list scans with filtered queries and pagination.
- NotifySales is an injected function. The server resolves the product, builds a plain-text message and selects the recipient. A name and email are required. The sender address is fixed and the customer's email becomes Reply-To. The application stores no contact database. Local Mailpit is the sales inbox for the demo.
- HTTP 204 follows successful SMTP handoff. On rejection the form retains the draft. An ambiguous delivery timeout could still produce a duplicate on retry. The process-local enquiry limiter and request size limit suit one local instance.

## Design refinements

The green pendant and amber bulb replace the previous radial mark. The room guide links a use case to an existing product. A native dialog provides full-size photos with keyboard dismissal. The five picked products remain in the same order regardless of shortlist or sorting.

Saved lights use browser storage for product IDs only. This avoids an account and keeps contact details out of saved preferences. Switching origin, browser or device creates a different list. A storage failure leaves the rest of the catalogue usable. Sorting works on the current result set. Category badges are assigned before sorting so price changes cannot alter rating labels.

The optional browser checks run against a local Compose stack. An isolated test marker identifies a single Mailpit delivery. A separate simulated outage provides a repeatable draft recovery check without stopping the inbox.

## Scope and another day

There is no checkout, account system or admin interface. The business goal ends with an enquiry. With another day, check keyboard and mobile navigation with users, refine image crops and extend browser coverage to WebKit. Before public use, configure authenticated SMTP, TLS, retention and abuse controls. Introduce an outbox and idempotency when durable delivery and deduplication become requirements.
