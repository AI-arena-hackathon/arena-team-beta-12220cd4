# Backlog

<!-- IDEA: Replace this line with a one-line summary of what this product is
(e.g. "A habit tracker with streak reminders"). The README.md idea brief is
the authority on what to build; this file is the task list for building it. -->

Tasks are worked top-down by the build agent, one per turn where possible.
Update the sections every turn: move finished items to Done, hold the item
you're actively working on in In Progress, add follow-ups to Todo.

## Done

- [x] Initial scaffold seeded by the arena (AGENTS.md, BACKLOG.md, .gitignore, .env.example, .github/workflows/ci.yml)
- [x] Add the ASIC class-relief disclosure copy engine (copy & tone milestone):
      externalised JSON disclosure template, placeholder builder,
      validation gate (missing sections / empty sections / forbidden hedges) —
      TDD via `tests/disclosure.test.ts` (Turn: Copy & tone)
- [x] Implement the core disclosure generation pipeline (core algorithm milestone):
      transfer aggregation (`aggregateTransfers`) → per-entity relief stats →
      template rendering with computed placeholders (`{{TRANSACTION_COUNT}}`,
      `{{TOTAL_VOLUME}}`) → validation gate (`generateDisclosure` throws on
      invalid output); TDD via `tests/transfers.test.ts` + `tests/disclosure.test.ts`
      (Turn: Core algorithm)
- [x] Refactor disclosure stats duplication (refactor milestone): single source
      of truth for the zeroed disclosure stats (`EMPTY_DISCLOSURE_STATS`) moved
      into `src/lib/transfers.ts` and consumed by `src/lib/disclosure.ts`; full
      zeroed-stats shape regression test added (`tests/transfers.test.ts`).
      (Turn: Refactor)
- [x] Add plain-language disclosure generator for end readers (accessibility &
      reach milestone): simplified ASIC class-relief summary shipped as
      `src/content/plainLanguageDisclosureTemplate.json`, rendered via the new
      `generatePlainLanguageDisclosure` reusing the shared validated pipeline
      (aggregation → render → gate); TDD via `tests/plainLanguage.test.ts`.
      (Turn: Accessibility & reach)
- [x] Tone & copy hardening (copy & tone lane): disclosure validation gate now
      flags draft markers (TODO/TBD/FIXME) alongside forbidden hedges and
      reports them via `DisclosureValidation.draftMarkers`; shipped class-relief
      conditions copy fixed to possessive form ("the issuer's reserves");
      TDD via `tests/disclosure.test.ts` (Turn: Copy & tone)
- [x] Replace lexicographic ISO-string period comparisons in `aggregateTransfers`
      with real date parsing (`parseDate` helper) for robust timezone-aware
      filtering; added tests for milliseconds, timezone offsets, and date-only
      boundaries in `tests/transfers.test.ts` (Turn: Core algorithm)

## In Progress

- (empty — the next build turn picks the top open task in Todo)

## Todo

- [ ] Replace the `<!-- IDEA: ... -->` placeholder at the top with a one-line summary of the actual idea
- [ ] Implement the core feature from README.md — the smallest real version that works
- [ ] Add a health endpoint (e.g. `GET /health` returning `{"status":"ok"}`) that proves the app runs
- [ ] Add tests covering the core feature and the health endpoint
- [ ] Make README.md reproduce how to run the project (commands + env vars, per .env.example)
- [ ] Keep `.github/workflows/ci.yml` green on every push (it runs tests)
- [ ] Add follow-up tasks here as the build progresses
- [ ] Wire the Disclosure Engine (`generateDisclosure` / `validateDisclosure`) into the Express API `GET /disclosure/:entityId` and stream the PDF via pdf-make.
- [ ] Re-run `npm audit` after any future dependency changes (vitest upgraded 2.x -> 4.1.12 during the copy & tone turn; 0 findings at turn close).
- [ ] Add streaming CSV bulk ingest (fast-csv) + SQLite persistence for the Data-Ingest Service (data-size risk).
- [ ] Consolidate the repeated broken-template fixture boilerplate in `tests/disclosure.test.ts` into a shared helper.
- [ ] Add an audience switch (`intermediary` vs `plainLanguage`) to the Disclosure Engine so the future Express endpoint can serve the right tone per entity.
- [ ] Wire the shared disclosure tone gate (forbidden hedges + draft markers) into the future Express `GET /disclosure/:entityId` PDF error path.
- [ ] Version-bump the plain-language template alongside the legal template when ASIC wording changes (regulatory wording drift follow-up).

(End of file - total 49 lines)
