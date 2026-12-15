# Working agreements for Lumen

Keep the five customer flows in [TESTING.md](TESTING.md) demonstrable. Use [ARCHITECTURE.md](ARCHITECTURE.md) to find the change boundary and [DECISIONS.md](DECISIONS.md) for existing assumptions.

## Before editing

- State the user-visible outcome and one failure case. Read the relevant implementation and its nearest test.
- Keep changes focused. Introduce an abstraction when it isolates a real dependency, repeated rule or test boundary. Avoid speculative infrastructure.
- Preserve local edits, secrets and the feature branch history. Use synthetic contact details in examples and tests.

## While editing

- Keep HTTP handling in `api/app.ts`, catalogue rules in `api/catalogue.ts` and provider wiring in `api/main.ts`. Pass dependencies explicitly.
- Keep the backend authoritative for product identity and recipients. Validate untrusted input at the boundary. Keep secrets and contact details out of logs.
- Keep visual tokens in `web/style.css`. Use labelled controls and keyboard-accessible interactions. Preserve the enquiry draft on failure.
- Add a regression case for each bug. Prefer visible behaviour or HTTP outcomes over internal call order. Never erase an inbox to make a test deterministic.
- Record changed assumptions in the decision record. Update the relevant diagram if a request path changes.

## Review and handoff

- Check the diff for unrelated files, hidden configuration assumptions and unintended changes to the five flows.
- Do not run builds or tests automatically. Give the developer the relevant commands from [TESTING.md](TESTING.md). Distinguish written checks from observed results.
- Record consequential AI suggestions, corrections and the evidence behind them in [AI_USAGE.md](AI_USAGE.md). Never invent prompts, test results or human review time.
