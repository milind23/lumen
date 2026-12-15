# Add Lumen’s product catalogue and local sales inbox

Customers can browse five owner-selected lamps, compare top-rated products by category, search the full catalogue and enquire about one lamp. The local sales inbox makes the complete flow reviewable without credentials.

## Run locally

Start Docker Desktop. Run these commands in order.

```sh
git clone --branch feature/catalogue https://github.com/milind23/lumen.git
cd lumen
docker compose up --build
```

Open [Lumen](http://localhost:3000) and [Mailpit](http://localhost:8025). Press `Ctrl+C` to stop.

## Review the five flows

1. On Home, check the five featured lamps. Open Table and sort by lowest price. Fold moves first while Orbit and Sola keep their badges.
2. Search for `mushroom`. Open Sola and refresh the page to confirm that the product link still works.
3. Send a fictional enquiry. Check the thank-you message in Lumen and the product ID, message and reply address in Mailpit.

## Engineering choices

- The server reads validated local fixtures through `ProductSource`. The same selection function handles the five owner picks, category ranking and search. The client never contacts a third-party product service.
- `createApp(source, notify)` exposes the two replaceable dependencies. The route owns product lookup and the server chooses the recipient. Injecting a rejecting sender makes the failure path reproducible.
- The customer sees a thank-you message only after SMTP acceptance. A failed send leaves the draft available. An ambiguous timeout can still cause a duplicate on retry.

One correction worth reviewing is the home-page selection. The first implementation silently dropped missing IDs. Startup now rejects missing or repeated picks. The regression cases are in `tests/api.test.ts`.

## Time and verification

I spent **4 hours** on the exercise. Planning included choosing lighting to guide the visual design and deciding how to separate the UI, product source and email provider.

The local application build succeeded. The following checks still need recorded results.

- [ ] Fresh Compose startup within ten minutes
- [ ] Type checking and 21 API and component cases
- [ ] Nine Chromium scenarios, including a matching message in Mailpit
- [ ] Stopped-inbox recovery and keyboard walkthrough

[Architecture](https://github.com/milind23/lumen/blob/feature/catalogue/ARCHITECTURE.md) · [Decisions](https://github.com/milind23/lumen/blob/feature/catalogue/DECISIONS.md) · [Test guide](https://github.com/milind23/lumen/blob/feature/catalogue/TESTING.md) · [AI usage](https://github.com/milind23/lumen/blob/feature/catalogue/AI_USAGE.md)
