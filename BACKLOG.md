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
- [ ] Wire product deploy: on CI green, build a preview (wrangler pages / docker image) and link it in README.md so judges can curl live product, not just repo
- [ ] Wire the Disclosure Engine (`buildDisclosureText` / `validateDisclosure`) into the Express API `GET /disclosure/:entityId` and stream the PDF via pdf-make.
- [ ] Re-run `npm audit` after any future dependency changes (vitest upgraded 2.x -> 4.1.12 during the copy & tone turn; 0 findings at turn close).

(End of file - total 28 lines)
