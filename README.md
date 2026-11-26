# Script Assist – QA Automation Take-Home

Playwright + TypeScript test framework for Sauce Demo UI and Restful Booker API.

## Prerequisites
- Node.js 20 or newer
- npm

## Setup
```bash
npm install
npx playwright install chromium
```

## Run tests
```bash
npm test                         # all tests
npm run test:ui                  # Sauce Demo UI tests
npm run test:api                 # Restful Booker API tests
npm run test:legacy              # corrected legacy tests
npm run test:legacy:repeat       # required 10 repeats / 4 workers
npm run test:smoke               # @smoke subset
npm run test:regression          # @regression subset
npm run test:exploratory         # exploratory regression placeholder
npm run lint
```

## Design decisions
- Page Object Model keeps selectors and page actions out of test intent.
- Tests create their own browser context and data; there is no mutable shared cart state.
- Playwright locators and web-first assertions are used instead of fixed sleeps.
- API calls are wrapped in `BookingClient`; each created booking is deleted after the scenario.
- The UI cart reload scenario verifies the demo app's persisted cart state rather than assuming it.
- Tags permit smoke and regression selection from the CLI.

## Legacy test diagnosis
1. **login works:** `fill()` calls were not awaited and a fixed 3-second sleep was used. Await every action and assert the resulting URL/page state with a web-first assertion.
2. **add item to cart:** a module-level `cartCount` leaked mutable state between tests/workers and the XPath was positional. Each test now owns its browser context, adds a named product through a scoped locator, and checks the badge.
3. **cart has two items:** `toBeGreaterThanOrEqual(0)` is always true for any count. The corrected test asserts exactly two cart rows and adds two known products itself.
4. **sort by price low to high:** checking only that prices exist does not validate sorting. The corrected test parses numeric prices and compares the observed array to an ascending copy.

## Repeated-run evidence
Run `npm run test:legacy:repeat` and paste the actual terminal summary here before submission. Do not claim a pass until this command has completed in your environment. Investigate and fix any failures before recording the result.

## Exploratory testing / evidence
Explore `problem_user` and `performance_glitch_user` manually. Record only reproducible findings with exact steps, expected/actual results, severity rationale, and screenshots under `docs/evidence/`. The supplied assignment explicitly says not to invent defects. Once a confirmed issue exists, add a focused regression test (for example `test.fail()` while the defect remains).

## Assumptions and known gaps to close before submission
- The API negative-payload status can vary on the public demo; the current test accepts 400 or 500 and should be refined after observing the live service.
- Confirm the API's auth-failure status and invalid-payload behaviour against the live API before finalizing.
- Exploratory findings and screenshots are intentionally not fabricated; add them only after reproducing issues.
- Run all tests and lint locally, record actual results, and review the generated HTML report.

## AI assistance
ChatGPT was used to help interpret the assignment, propose the initial framework structure, and draft test scaffolding. The candidate reviewed and must validate, understand, and be able to explain every submitted file. Any final changes and test results are the candidate's own verified work.
