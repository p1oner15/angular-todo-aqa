# Angular Todo App — AQA Test Suite

Playwright E2E test project for the Angular Todo App (JSONPlaceholder backend).

---

## Implemented tests

| ID | Description | File | Type |
|----|-------------|------|------|
| TC-01 | Create a new task | `todo.spec.ts` | Positive |
| TC-02 | Mark task as completed | `todo.spec.ts` | Positive |
| TC-03 | Delete a task | `todo.spec.ts` | Positive |
| TC-04 | Edit task title inline | `todo.spec.ts` | Positive |
| TC-05 | Filter — Active only | `todo.spec.ts` | Positive |
| TC-06 | Filter — Completed only | `todo.spec.ts` | Positive |
| TC-07 | Empty / whitespace input rejected | `todo.spec.ts` | Negative |
| TC-08 | 500-character title boundary | `todo.spec.ts` | Boundary |
| TC-09 | Escape key cancels edit | `todo.spec.ts` | Negative |
| TC-10 | State lost after page reload | `todo-api.spec.ts` | API Edge Case |
| TC-11 | POST response carries server-generated ID | `todo-api.spec.ts` | API Edge Case |
| TC-12 | 2-second API latency handled gracefully | `todo-api.spec.ts` | API Edge Case |
| TC-13 | Graceful degradation when API is offline | `todo-api.spec.ts` | API Edge Case |

---

## Project structure

```
├── docs/
│   ├── TEST_CASES.md      # 13 test cases (positive, negative, boundary, API edge)
│   └── BUG_REPORTS.md     # 5 bug reports with severity & priority
├── tests/
│   ├── pages/
│   │   └── TodoPage.ts    # Page Object — all UI interactions in one place
│   ├── todo.spec.ts       # TC-01…TC-09 (core scenarios)
│   └── todo-api.spec.ts   # TC-10…TC-13 (API edge cases + mocking)
├── playwright.config.ts   # Chromium + Firefox + WebKit, baseURL, timeouts
├── package.json
├── tsconfig.json
└── README.md
```

---

## Architecture decisions

### Page Object Pattern
All selectors and user-facing interactions live in `tests/pages/TodoPage.ts`. Tests never contain raw selectors — this makes selector updates a one-file change. If the real app uses different attributes (e.g. `data-testid`), only the `SELECTORS` constant at the top of `TodoPage.ts` needs updating.

### API interaction strategy
Rather than fire-and-forget clicks, each mutating action (`addTodo`, `checkTodo`, etc.) awaits the corresponding network response (`POST`, `PUT`, `DELETE`). This eliminates flakiness caused by the documented up-to-2-second JSONPlaceholder latency.

### API mocking (todo-api.spec.ts)
TC-12 and TC-13 use Playwright's `page.route()` to inject controlled network conditions without relying on real network state. This keeps the API edge-case tests deterministic and fast.

---

## Prerequisites

- Node.js **v18+** (tested on v22)
- npm **v9+**
- Angular Todo App running on **http://localhost:4200**

---

## Setup & run

```bash
# 1. Start the Angular app (in a separate terminal)
cd angular-todo-app
npm install
npm start

# 2. Install test dependencies
cd ../          # this folder (where package.json lives)
npm install
npx playwright install

# 3. Run all tests (Chromium + Firefox + WebKit)
npm test

# 4. Run only Chromium (faster for local dev)
npm run test:chromium

# 5. Open HTML report after a run
npm run report
```

---

## Selector adjustment

If the real app does not use standard TodoMVC CSS classes, update the `SELECTORS` map in [`tests/pages/TodoPage.ts`](tests/pages/TodoPage.ts):

```ts
const SELECTORS = {
  newTodoInput: '.new-todo',       // ← change to real selector
  todoItems:    '.todo-list li',   // ← e.g. 'app-todo-item' or '[data-testid="todo-item"]'
  ...
};
```

---

## Known limitations

- **Bug reports (docs/BUG_REPORTS.md)** — BUG-003 and BUG-005 require the real app to reproduce; TC-13 shows BUG-004 failing by design (JSONPlaceholder does not persist).
- Selectors assume standard TodoMVC markup; see "Selector adjustment" above if the app differs.
