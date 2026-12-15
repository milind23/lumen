# Lumen

A lighting catalogue with five hand-picked products, category rankings, search and sales enquiries. React and TypeScript share the validation contract with Express. Express is enough for three API routes and serves the Vite output from the same origin. Mailpit lets a reviewer inspect real SMTP messages locally without signing up for a service.

## Run locally

Start Docker Desktop or Docker Engine with Compose v2. In the directory containing this README and compose.yaml, run

```sh
docker compose up --build
```

Open [Lumen](http://localhost:3000) and the [local sales inbox](http://localhost:8025). The initial Docker and npm downloads require network access. Product data, photography and fonts are local. No API keys, sign-in or configuration are required. Use fictitious contact information.

- If port 3000, 8025 or 1025 is taken by another copy, stop that copy with Ctrl+C or run `docker compose stop` in its directory.
- If Compose cannot reach Docker on macOS, run `open -a Docker` and wait for the engine to start.
- To change the receiving address, copy .env.example to .env and set SALES_EMAIL. Mailpit captures all mail locally.
- Stop with Ctrl+C. Running `docker compose down` removes the containers and the temporary inbox.

## Walkthrough

| Action | Expected result |
|---|---|
| Open Home | Sola, Bell, Arc, Fold and Halo in the featured grid. The large photo links to a product. |
| Open Table | Orbit and Sola have top-rated labels. Fold and Kumo follow. |
| Search for `MuShRoOm` | Only Sola appears. An unmatched term offers a way back to all lights. |
| Click Sola | A dedicated page shows the photo, description, price and rating. |
| Click Enquire | Required name and email, optional message. Submit once and confirm the thank-you message and one email with the product ID, correct reply address and message in Mailpit. |
| Stop Mailpit with `docker compose stop inbox` and submit again from a freshly opened product | Form values remain. No thank-you message appears. Run `docker compose start inbox` and retry. |

## Local checks

With Node 24 and npm, run the following from the project root. The tests use injected mail functions. The walkthrough covers actual SMTP receipt.

```sh
npm ci
npm run check
npm test
npm run build
```

The optional end-to-end suite exercises the running Compose app and writes a synthetic email to local Mailpit. After npm ci, install Chromium once with `npx playwright install chromium` and run `npm run test:browser`. These checks are separate from the one-command reviewer setup.

For development without the app container, run `docker compose up -d inbox` and then `npm start` after building. Rebuild after client edits. Stop any other app instance first.

## Change the catalogue

Edit the five IDs in [selection.json](api/selection.json) to change the home page order. The separate spotlight list refers to products with wide photos. Edit [inventory.json](api/inventory.json) for product records. Rebuild the container to pick up changes. See [decisions](DECISIONS.md), [photo credits](CREDITS.md) and [AI usage](AI_USAGE.md).
