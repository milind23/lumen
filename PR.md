## Add a browsable lighting catalogue and sales enquiries

The home page shows five editorial picks. Categories rank lights independently. Search and product details lead to a validated enquiry sent to a local sales inbox.

ProductSource and NotifySales isolate the two dependencies expected to change. The included catalogue uses nine local fixtures. Mailpit captures enquiries without sending external email.

## Reviewer walkthrough

Run Docker Compose as described in README.md. Search for mushroom, open Sola, send an enquiry and inspect Mailpit. Repeat with the inbox stopped to check that failed submissions retain form values.

## Verification before submission

- [ ] Type checking, API and component tests
- [ ] Clean Docker startup under ten minutes
- [ ] Desktop and mobile walkthrough including SMTP failure
- [ ] Personal review, AI corrections and actual time recorded
