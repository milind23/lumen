# AI usage

OpenAI Codex (GPT-6) in ChatGPT Work Mode assisted with planning, implementation and review. OpenAI image generation produced the pendant logo. AGENTS.md records the project conventions, including manual test execution.

## Plan and key moments

1. Read the challenge, identify the five acceptance flows and design one React and Express application.
2. The candidate asked for design patterns and good engineering practices. Use an injected product provider and an injected sales notification function. Keep ranking and search independent of HTTP.
3. Review the ambiguity around top-rated products. Separate the owner’s five home picks from numeric ranking in categories.
4. The candidate challenged the placeholder illustrations and asked for real photography. Retain the lighting domain and use locally stored credited images with matching product descriptions.
5. After the candidate flagged the resemblance of the original radial logo to another product, use a pendant silhouette, retain the existing motion and add room-based browsing. Map the five required flows to manual checks and optional Playwright coverage, including the sales inbox.

## Correction caught during review

The first implementation filtered away missing home products. Tracing the lookup against the requirement for five distinct picks showed that a deleted ID could silently produce four cards and a duplicate ID could repeat a tile. The revised implementation rejects either configuration at startup. Regression cases are included in tests/api.test.ts.

## Review status and time log

The candidate confirmed that the first Docker version ran on port 3000 and reviewed the photographic redesign. The latest logo, room guide, shortlist and browser checks still require a local walkthrough. No automated test or production build was run by the assistant. A human review, timed setup and end-to-end inbox verification are outstanding.

Before submission, record the actual time spent planning, building, testing and reviewing, including the redesign. Add any further tools, prompts, corrections and verification results from the candidate's review.
