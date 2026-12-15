# Lumen architecture

[Run locally](README.md) · [Decision record](DECISIONS.md) · [Acceptance checks](TESTING.md) · [AI review notes](AI_USAGE.md)

The application has three likely points of change. A product source supplies records, React decides how to present them, and a notification function delivers an enquiry. The owner’s selection rules stay in the server when any of those change.

## System boundaries

[The Dockerfile](Dockerfile) builds the frontend with Vite. At runtime a single Node process serves the static build and API. [Compose](compose.yaml) adds the local SMTP inbox. The diagram shows how the browser and server share contracts. Mailpit is the only additional service.

```mermaid
flowchart TD
    React["React views"] -->|"HTTP"| Routes["Express application"]
    React -.-> Schema["Shared enquiry schema"]
    Routes -.-> Schema
    Routes --> Select["Selection and ranking"]
    Routes --> Source["ProductSource.list()"]
    Routes --> Notify["NotifySales"]
    Source -->|"Implemented by"| Local["Validated JSON adapter"]
    Notify -->|"Implemented by"| SMTP["Nodemailer sender"]
    Root["api/main.ts"] -.->|"Injects both dependencies"| Routes
    SMTP -->|"SMTP"| Mailpit["Mailpit inbox"]
```

[web/main.tsx](web/main.tsx) reads the URL and fetches one listing or detail response. [shared/contracts.ts](shared/contracts.ts) defines the types and Zod schemas. The server validates the inventory on startup and checks enquiries at the HTTP boundary. The React form uses the same enquiry schema for feedback. The browser relies on the declared TypeScript shapes for product responses. A future remote adapter must validate its input before returning those records.

| Route | Responsibility | Contract |
|---|---|---|
| `GET /api/products` | Browse, rank or search | Returns categories, featured products and other items. Home also supplies spotlights. Search and category filters are mutually exclusive. Invalid queries return 400. |
| `GET /api/products/:id` | Resolve the detail URL | Returns the product and categories or 404. The browser can reload a detail URL directly. |
| `POST /api/enquiries` | Validate the contact, look up the lamp and call the sender | Returns 204 after acceptance. Invalid input, an unknown product, large payloads, excessive requests and sender failures have distinct outcomes. |

## How products reach the grid

[api/local-source.ts](api/local-source.ts) parses the fixture, checks for duplicate IDs and evaluates the home selection before accepting requests. The data is held in memory. [api/catalogue.ts](api/catalogue.ts) keeps the selection rules independent of Express.

```mermaid
flowchart TD
    Request["GET /api/products"] --> Validate{"Valid query?"}
    Validate -->|"No"| Bad["400"]
    Validate -->|"Yes"| Read["Read product list"]
    Read --> Mode{"Filter"}
    Mode -->|"None"| Home["Resolve five unique IDs in owner order"]
    Mode -->|"Category"| Rank["Filter and rank by rating, then ID"]
    Mode -->|"Search"| Search["Match text across four fields"]
    Rank --> Split["First two featured, remainder separate"]
    Search --> Results["Only matches, no featured items"]
    Home --> View["React catalogue"]
    Split --> View
    Results --> View
```

**Why price sorting preserves badges.** For Table, the server returns Orbit and Sola in `featured`, with Fold and Kumo in `items`. [Catalogue.tsx](web/Catalogue.tsx) sorts a copy of the combined list and checks featured membership using the original product objects. Fold can move first without taking Orbit’s badge. If the UI starts cloning individual objects, compare IDs instead. A [component regression case](tests/catalogue.test.tsx) checks this behaviour.

The All lighting and Saved views reuse the unfiltered response. [Shortlist.tsx](web/Shortlist.tsx) shares saved IDs through React context and browser storage. The [room guide](web/RoomGuide.tsx) links back to existing product pages.

## What a successful enquiry means

```mermaid
sequenceDiagram
    participant Form as React form
    participant API as Express
    participant Products as Product source
    participant Sender as Sales notifier
    participant Inbox as Mailpit
    Form->>API: POST product ID and contact details
    API->>API: Validate body and apply request limits
    alt Request rejected
        API-->>Form: 400, 413, 415 or 429
    else Valid request
        API->>Products: List products
        Products-->>API: Catalogue
        alt Unknown product
            API-->>Form: 404
        else Known product
            API->>Sender: Send contact and resolved product
            Sender->>Inbox: Submit plain-text email
            alt SMTP accepted
                Inbox-->>Sender: Accepted
                Sender-->>API: Resolve
                API-->>Form: 204
                Form->>Form: Show thank-you message
            else SMTP error or timeout
                Sender-->>API: Reject
                API-->>Form: 503
                Form->>Form: Keep draft for retry
            end
        end
    end
```

The [route](api/app.ts) accepts a positive product ID, name, email and optional message. The JSON parser limits bodies to 8 KiB. The enquiry limiter allows ten requests per IP per minute in one process. The strict schema rejects extra fields such as a recipient or subject. The server resolves the product and [constructs the email](api/mail.ts). The configured address is the recipient. Mailpit captures the message locally. The customer’s email goes into `Reply-To`.

The [form](web/Enquire.tsx) disables submission while waiting. The customer sees success only for 204. SMTP acceptance is the local success condition. The [browser scenario](e2e/catalogue.pw.ts) checks the stronger observable result by finding the email in Mailpit. A timeout after acceptance can leave the client uncertain and a retry can produce a duplicate.

## Design patterns in the implementation

The [application factory](api/app.ts) accepts two dependencies. [api/main.ts](api/main.ts) supplies the real source and sender. [The HTTP tests](tests/api.test.ts) exercise the same routes with a recording sender.

```ts
// Application entry point
createApp(localSource, notify).listen(3000, () =>
  console.log("Lumen ready on port 3000"),
);

// Inside an API test
const send = vi.fn(async () => {});
const client = request(createApp(localSource, send));
```

| Pattern | Implementation | Why it earns its place |
|---|---|---|
| Application factory and manual dependency injection | `createApp(source, notify)` builds an Express app. The entry point starts the listener. | API tests can supply a recording or rejecting sender without connecting to SMTP. |
| Ports and adapters | `ProductSource.list()` and `NotifySales` describe the operations. The local adapter and Nodemailer function implement them. | A provider-specific change can stay near the integration. The product model still imposes ID and image constraints. |
| Composition root | [api/main.ts](api/main.ts) chooses the inventory source, SMTP configuration and sender. | Runtime choices are visible in one place without a dependency injection framework. |
| React context provider | [Shortlist](web/Shortlist.tsx) exposes saved IDs and a toggle to the header, tiles and product page. | Sibling components share one preference without a global state library. |
| Shared schema validation | [shared/contracts.ts](shared/contracts.ts) defines the enquiry schema and derives its TypeScript type. | Client and server agree on field rules while the server enforces them independently. |

## SOLID review

| Principle | Evidence | Limit or change trigger |
|---|---|---|
| Single responsibility | HTTP handling, catalogue selection, inventory loading and message formatting have separate modules. | The enquiry route still coordinates lookup and sending. Extract that workflow if a second caller needs it. |
| Open/closed | Another sender can satisfy `NotifySales` without rewriting the route. | A remote product model needs mapping. Different identifiers and image hosting may require contract changes. |
| Liskov substitution | A sender must resolve after acceptance and reject on failure. The [API cases](tests/api.test.ts) exercise both outcomes with doubles. | A sender that ignores errors would cause false confirmations. Multiple live providers have yet to be compared. |
| Interface segregation | The product interface exposes one read operation. The mail dependency is a single function. | Fetching a full list for one product is economical at 12 records. Remote lookup or pagination would justify a narrower query. |
| Dependency inversion | Routes use the two contracts. The entry point knows about JSON and SMTP. | HTTP orchestration remains in Express. The pure selection and formatting functions can be reused outside it. |

## How to make a small change

Suppose a category should highlight three lamps. In [select](api/catalogue.ts), change the split point for both slices together. Preserve the rating tie-break and the five independent home picks. Update the category expectations in [API tests](tests/api.test.ts), [component tests](tests/catalogue.test.tsx), [browser scenarios](e2e/catalogue.pw.ts) and the [manual checklist](TESTING.md). The critical check is that every category member appears exactly once. The grid already reads featured membership from the response.

For larger changes, see [provider migration and complexity limits](DECISIONS.md#where-the-design-would-change).
