# Lumen

A lighting catalogue for customers who want to compare lamps and ask sales about a specific product. The demo includes 12 lamps, five featured products chosen by the owner and a local sales inbox.

[Architecture](ARCHITECTURE.md) · [Decisions](DECISIONS.md) · [Test guide](TESTING.md) · [AI usage](AI_USAGE.md) · [Time spent](AI_USAGE.md#time-spent) · [Credits](CREDITS.md)

## Run locally

Start Docker Desktop or Docker Engine with Compose v2. From the folder containing `compose.yaml`, run

```sh
docker compose up --build
```

Open [Lumen](http://localhost:3000) and [Mailpit](http://localhost:8025). The first run downloads images and npm packages. The catalogue, photographs and fonts ship with the app. No account, API key or local Node installation is required for this path.

Use fictional contact details. Mailpit captures messages locally. To change the address shown in the inbox, copy [.env.example](.env.example) to `.env` and set `SALES_EMAIL`. Changing that address still routes mail to Mailpit.

## Try the five flows

| Step | What to look for |
|---|---|
| 1. Open Home | The featured grid shows Sola, Bell, Arc, Fold and Halo in that order. |
| 2. Choose Table and sort by lowest price | Fold moves to the front. Orbit and Sola keep their top-rated badges. |
| 3. Search for `mushroom` | Only Sola matches. The term appears in its description. |
| 4. Open Sola and refresh | The product URL still opens the same lamp, with its price, rating and photo. |
| 5. Choose Enquire and submit a name and email | Look for the thank-you message and one matching email in Mailpit. Check the product ID and reply address. |

The owner controls the home order in [selection.json](api/selection.json). Category rankings come from [inventory.json](api/inventory.json). Rebuild after editing either file.

## How it fits together

```mermaid
flowchart TD
    UI["React in the browser"] -->|"HTTP on port 3000"| API["Express routes"]
    UI -->|"Saved IDs"| Store["Browser storage"]
    API -->|"Read products"| Data["Local catalogue adapter"]
    API -->|"Select and rank"| Rules["Catalogue rules"]
    API -->|"Send enquiry"| Mail["Nodemailer"]
    Data --> Inventory["Validated JSON inventory"]
    Rules --> Picks["Owner selections"]
    Mail -->|"SMTP"| Inbox["Mailpit"]
```

React keeps the product tiles, shortlist and enquiry form in separate components. Using TypeScript on both sides lets the form and Node.js API share a validation schema. Express serves the Vite output and three routes from one origin. The browser fetches product records through the API. Mailpit is a separate container so reviewers can inspect email delivery and simulate an outage.

The [architecture walkthrough](ARCHITECTURE.md) follows the request paths and maps the design patterns to source files. The [decision record](DECISIONS.md) explains what changes when the product source, visual design or email provider changes.

## Check the implementation

Use Node 24 and npm in a second terminal for development checks.

```sh
npm ci
npm run check
npm test
npm run build
```

For the browser suite, leave Compose running. Install Chromium once with `npx playwright install chromium`, then run `npm run test:browser`. One scenario sends a synthetic enquiry to the local inbox. See [TESTING.md](TESTING.md) for the manual outage drill and the scope of each suite.

For local development with only Mailpit in Docker, stop the full stack, run `docker compose up -d inbox`, then `npm start` after building. Rebuild after client edits.

## Stop or troubleshoot

- Stop the stack with Ctrl+C. Running `docker compose down` removes the containers and temporary inbox.
- If a port is occupied, check for another copy using ports 3000, 8025 or 1025. Stop that copy from its project folder.
- For a daemon connection error, start Docker and wait until `docker info` succeeds.
- If the catalogue reports `ENOSPC` while creating its temporary directory, check free space on the host and in Docker Desktop. Inspect usage with `docker system df`. The startup log is available through `docker compose logs catalogue`.
