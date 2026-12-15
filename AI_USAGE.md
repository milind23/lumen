# AI usage and review

[Working agreements](AGENTS.md) · [Design decisions](DECISIONS.md) · [Verification guide](TESTING.md)

## Tools and ownership

OpenAI Codex (GPT-6) in ChatGPT Work Mode helped interpret the brief, draft TypeScript and CSS, write tests and prepare the documentation. OpenAI image generation produced the green pendant mark. The lamp photographs are [credited separately](CREDITS.md). The running catalogue has no AI service dependency.

[AGENTS.md](AGENTS.md) records the repository instructions. It was written during implementation. It keeps HTTP handling, selection rules and provider wiring separate, asks for regression coverage, and reserves builds and test execution for manual runs.

## Planning the product and architecture

I started by choosing a product that could guide the visual design. With lamps, a customer can start with a space such as a reading corner, compare how different lights look in a room and ask sales about one specific piece. That shaped the photography, the table, floor and pendant categories, and the choice to make finish and placement searchable.

During planning, I separated the three areas most likely to change. React owns the presentation. The API reads products through [`ProductSource`](api/catalogue.ts) and sends enquiries through [`NotifySales`](api/app.ts). That separation let me change the photography and branding without touching email delivery.

## Implementation plan

1. Map the five customer actions to observable outcomes, including receipt in the sales inbox.
2. Build a React client and a Node.js API with shared enquiry validation. Keep product retrieval and notification delivery replaceable.
3. Use deterministic product data and a local inbox. Exercise success and failure independently.
4. Review generated changes against the brief, then document assumptions, limits and remaining verification.

## Five moments that changed the result

These are paraphrased requests and review questions. The commit IDs refer to the feature branch.

| Direction or review question | What changed | Where to inspect |
|---|---|---|
| Which parts are expected to change after the demo? | The implementation isolates the catalogue source and sales sender. The original suggestion of a live Fake Store dependency gave way to a local adapter for predictable review. | `d51e362` · [application factory](api/app.ts) |
| What happens if the owner’s list contains a deleted or repeated product? | The original lookup silently returned fewer than five distinct products. Startup validation and regression cases now cover the invalid selections. | `ac20c71` · [selection rules](api/catalogue.ts) and [tests](tests/api.test.ts) |
| Why sell lamps, and would real photographs improve the design? | The lighting domain stayed. Locally served images replaced placeholder illustrations. Four lamps per category make leaders and additional choices easy to demonstrate. | `ac20c71` · [inventory](api/inventory.json) and [credits](CREDITS.md) |
| The original radial mark resembled another product. How could the identity feel specific to lighting? | A pendant silhouette replaced the radial icon. The room guide and shortlist give visitors two ways to return to an existing product page. | `30f15c8` · [brand component](web/ui.tsx) and [room guide](web/RoomGuide.tsx) |
| Can a test prove the sales inbox received the right message? | The browser scenario adds a unique marker, submits a synthetic enquiry and looks for one matching Mailpit email. A separate case simulates failure and retry. | `bab2643` · [browser scenarios](e2e/catalogue.pw.ts) |

## A correction in the generated code

The first version translated “show these five” into a lookup followed by a filter. That looked reasonable with a valid fixture. Reviewing the failure case exposed a mismatch with the requirement. With a missing ID such as 999, filtering simply dropped its slot. If the same valid ID appeared twice, the grid could still have five tiles but only four distinct products.

The earlier implementation is visible in Git.

```sh
git show d51e362:api/catalogue.ts
git diff d51e362 ac20c71 -- api/catalogue.ts tests/api.test.ts
```

The current code checks the count and uniqueness, resolves every configured ID and rejects a missing record. [The local adapter](api/local-source.ts) evaluates that selection before the server starts. Tests exercise both a duplicate and a missing ID. The trade-off is deliberate. A configuration mistake now blocks startup and identifies the invalid selection.

## Feedback from running locally

The original archive placed the source one level below the Git bundle. The first Compose command failed with `no configuration file provided`. I checked the directory listing and found `compose.yaml` one level below the folder where I had run the command. The revised package puts Compose, the README and the bundle together. A later `ENOSPC` failure occurred while creating a temporary directory. The [troubleshooting notes](README.md#stop-or-troubleshoot) keep that storage issue separate from the application’s build status.

## Time spent

I spent **4 hours** on the exercise, one hour over the suggested maximum of three. The split across planning, building, testing and review is still pending.

## Verification

The application built successfully on my Mac. The automated test results, Mailpit receipt and fresh setup time remain unconfirmed. The [test guide](TESTING.md) distinguishes simulated errors from a real stopped-inbox check.
