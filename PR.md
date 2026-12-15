## Add the Lumen lighting catalogue and local sales inbox

A visitor can browse five owner-selected lamps, compare ranked categories, search, inspect a lamp and contact sales. Every product lookup goes through Express. Mailpit captures enquiries locally. Failure leaves the contact form intact.

## Decisions for review

- Home is curated. Category pages label the two highest ratings and show the remaining options once.
- Local photos and inventory keep the demo independent of external product services.
- ProductSource and NotifySales isolate the data source and mail provider. There is no cart or account flow.
- The room guide and saved list help customers narrow the selection. Sorting never changes the rating badges.
- The optional browser suite covers all five acceptance paths. TESTING.md includes the expected fixtures and a manual outage drill.

## Walkthrough

Use the Docker command in README.md. Open Table, search for mushroom and enquire about Sola. Inspect the product ID, reply address and body in Mailpit. Repeat with the inbox stopped to check failure handling.

## Verification to record

- [ ] Type checking, API and React tests
- [ ] Clean Compose startup in under ten minutes
- [ ] Desktop and mobile review, including successful delivery and SMTP failure
- [ ] Personal code review, AI notes and actual time spent
