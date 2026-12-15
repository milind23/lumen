# Working agreements

- Keep the five acceptance flows easy to demonstrate. Document any changed assumption in DECISIONS.md.
- Keep HTTP handling in api/app.ts, catalogue rules in api/catalogue.ts and external wiring in api/main.ts. Pass providers explicitly. Add abstractions only for a specific change or test seam.
- Validate untrusted input at the server boundary. Never accept a recipient, subject or product title from the browser. Keep contact details and secrets out of logs.
- Keep visual tokens in web/style.css. Use semantic controls and labelled forms. Preserve user input on failure.
- Add a regression test for each bug. Prefer observable HTTP or user behaviour over implementation details.
- Keep commits focused. Do not run builds or tests automatically. Provide local commands and record only observed results.
- Record consequential prompts and corrections as they happen. Never invent test results or human review time.
