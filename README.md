# Lumen — lighting catalogue

A React + TypeScript client and Express 5 + TypeScript API. One language lets the form and server share validation. Vite builds the client, Express serves it alongside the API, and Mailpit captures SMTP mail locally. No accounts or keys required.

## Run

From this directory with Docker Desktop or Docker Engine and Compose v2 running, use

```sh
docker compose up --build
```

Open http://localhost:3000 and the sales inbox at http://localhost:8025. First startup needs network access for images and npm packages. Optional configuration is in .env.example. Mail stays in Mailpit even when you change SALES_EMAIL. Use fictitious contact details. Stop with Ctrl+C and run `docker compose down` to remove the containers and inbox.

## Review locally

With Node 24 and npm, run these commands from the project root. Tests use injected mail functions and require no running containers.

```sh
npm ci
npm run check
npm test
npm run build
```

For local development outside Docker, start only the inbox with `docker compose up -d inbox`, then use `npm start` after building. Rebuild after client edits. Stop the full Compose stack first to free port 3000.

## Manual walkthrough

1. Verify five studio picks, then open Table. Orbit should lead, followed by Sola and Fold.
2. Search for mushroom. Only Sola should remain. Open the tile and submit an enquiry.
3. Verify the thank-you message and one email containing the correct product, reply address and message in Mailpit.
4. Stop the inbox with `docker compose stop inbox`. Reload the detail page and submit again. Expect an error with the form preserved. Restart with `docker compose start inbox` and retry.

See DECISIONS.md for assumptions and AI_USAGE.md for review notes. This is a local demo. Timing, Docker startup and the walkthrough still require verification.
