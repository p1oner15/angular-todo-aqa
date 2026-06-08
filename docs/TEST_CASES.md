# Test Cases — Angular Todo App

## Legend
| Column | Meaning |
|--------|---------|
| ID | Unique identifier |
| Priority | P1 Critical / P2 High / P3 Medium |
| Type | Positive / Negative / Boundary / API Edge Case |

---

## TC-01 — Create a new task (Positive)

| Field | Value |
|-------|-------|
| **ID** | TC-01 |
| **Priority** | P1 |
| **Type** | Positive |
| **Feature** | Task creation |
| **Preconditions** | App is running at http://localhost:4200 |
| **Steps** | 1. Type `Buy groceries` in the new-todo input field. <br>2. Press **Enter**. |
| **Expected result** | • POST request is sent to JSONPlaceholder.<br>• Task `Buy groceries` appears in the list.<br>• Active task counter increments by 1.<br>• Input field is cleared. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-02 — Mark a task as completed (Positive)

| Field | Value |
|-------|-------|
| **ID** | TC-02 |
| **Priority** | P1 |
| **Type** | Positive |
| **Feature** | Task completion |
| **Preconditions** | At least one active task exists in the list |
| **Steps** | 1. Click the checkbox next to any active task. |
| **Expected result** | • PUT request is sent to JSONPlaceholder with `completed: true`.<br>• Task item receives `completed` CSS class.<br>• Task title is visually struck through.<br>• Active task counter decrements by 1. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-03 — Delete a task (Positive)

| Field | Value |
|-------|-------|
| **ID** | TC-03 |
| **Priority** | P1 |
| **Type** | Positive |
| **Feature** | Task deletion |
| **Preconditions** | At least one task exists |
| **Steps** | 1. Hover over any task item to reveal the × button.<br>2. Click the × (destroy) button. |
| **Expected result** | • DELETE request is sent to JSONPlaceholder.<br>• Task is removed from the list.<br>• Task count updates accordingly. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-04 — Edit a task title (Positive)

| Field | Value |
|-------|-------|
| **ID** | TC-04 |
| **Priority** | P2 |
| **Type** | Positive |
| **Feature** | Inline editing |
| **Preconditions** | At least one task exists |
| **Steps** | 1. Double-click on a task label.<br>2. Clear the text and type `Updated title`.<br>3. Press **Enter**. |
| **Expected result** | • PUT request is sent with the new title.<br>• Task label shows `Updated title`.<br>• Original title is no longer visible. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-05 — Filter by "Active" (Positive)

| Field | Value |
|-------|-------|
| **ID** | TC-05 |
| **Priority** | P2 |
| **Type** | Positive |
| **Feature** | Filtering |
| **Preconditions** | List contains at least one active and one completed task |
| **Steps** | 1. Complete one task.<br>2. Click the **Active** filter link in the footer. |
| **Expected result** | • Only uncompleted tasks are displayed.<br>• Completed tasks are hidden.<br>• URL fragment changes to `#/active`. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-06 — Filter by "Completed" (Positive)

| Field | Value |
|-------|-------|
| **ID** | TC-06 |
| **Priority** | P2 |
| **Type** | Positive |
| **Feature** | Filtering |
| **Preconditions** | List contains at least one completed task |
| **Steps** | 1. Complete one task.<br>2. Click the **Completed** filter link. |
| **Expected result** | • Only completed tasks are visible.<br>• Active tasks are hidden.<br>• URL fragment changes to `#/completed`. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-07 — Empty / whitespace-only input (Negative)

| Field | Value |
|-------|-------|
| **ID** | TC-07 |
| **Priority** | P1 |
| **Type** | Negative |
| **Feature** | Input validation |
| **Steps** | 1. Press **Enter** with an empty input.<br>2. Type `   ` (spaces only) and press **Enter**. |
| **Expected result** | • No task is added in either case.<br>• No POST request is sent.<br>• List count remains unchanged. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-08 — Maximum-length task title (Boundary)

| Field | Value |
|-------|-------|
| **ID** | TC-08 |
| **Priority** | P3 |
| **Type** | Boundary |
| **Feature** | Task creation |
| **Steps** | 1. Enter a 500-character string and press **Enter**. |
| **Expected result** | • App does not crash or freeze.<br>• Task is either created normally or a validation message is shown.<br>• No unhandled JS errors appear in the console. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-09 — Cancel edit with Escape key (Negative)

| Field | Value |
|-------|-------|
| **ID** | TC-09 |
| **Priority** | P2 |
| **Type** | Negative |
| **Feature** | Inline editing |
| **Steps** | 1. Double-click a task label to enter edit mode.<br>2. Change the text.<br>3. Press **Escape**. |
| **Expected result** | • No PUT request is sent.<br>• Original title is restored.<br>• Edit mode exits. |
| **Automated** | ✅ `todo.spec.ts` |

---

## TC-10 — State is not persisted after reload (API Edge Case)

| Field | Value |
|-------|-------|
| **ID** | TC-10 |
| **Priority** | P2 |
| **Type** | API Edge Case |
| **Feature** | JSONPlaceholder API behavior |
| **Steps** | 1. Create a new task with a unique title.<br>2. Reload the page. |
| **Expected result** | • The newly created task is gone after reload.<br>• This is **expected behavior** because JSONPlaceholder does not persist data. |
| **Automated** | ✅ `todo-api.spec.ts` |

---

## TC-11 — Server-generated ID on POST (API Edge Case)

| Field | Value |
|-------|-------|
| **ID** | TC-11 |
| **Priority** | P3 |
| **Type** | API Edge Case |
| **Feature** | JSONPlaceholder POST response |
| **Steps** | 1. Create a new task.<br>2. Inspect the POST response body. |
| **Expected result** | • Response contains an `id` field with a positive integer.<br>• The app uses this server-assigned ID for subsequent operations. |
| **Automated** | ✅ `todo-api.spec.ts` |

---

## TC-12 — Graceful handling of 2-second API latency (API Edge Case)

| Field | Value |
|-------|-------|
| **ID** | TC-12 |
| **Priority** | P2 |
| **Type** | API Edge Case |
| **Feature** | Async API / UX |
| **Steps** | 1. Simulate 2 s network delay (via Playwright route interception).<br>2. Create a task and mark it complete. |
| **Expected result** | • UI remains interactive during the delay.<br>• Operation completes successfully after the response arrives.<br>• No timeout error or crash. |
| **Automated** | ✅ `todo-api.spec.ts` |

---

## TC-13 — Graceful degradation when API is offline (API Edge Case)

| Field | Value |
|-------|-------|
| **ID** | TC-13 |
| **Priority** | P1 |
| **Type** | API Edge Case |
| **Feature** | Error handling |
| **Steps** | 1. Block all requests to JSONPlaceholder (abort in Playwright route).<br>2. Load the app. |
| **Expected result** | • App shows an error message or empty list — **not** a blank screen or uncaught exception.<br>• No unhandled JS errors in the browser console. |
| **Automated** | ✅ `todo-api.spec.ts` |
