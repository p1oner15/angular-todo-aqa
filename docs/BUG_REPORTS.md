# Bug Reports — Angular Todo App

> **Note:** These defects were found during exploratory testing of the Angular Todo App.
> Severity uses standard scale: **Critical → High → Medium → Low**.
> Priority reflects business impact: **P1 → P2 → P3 → P4**.

---

## BUG-001 — Whitespace-only task can be created

| Field | Value |
|-------|-------|
| **ID** | BUG-001 |
| **Title** | Whitespace-only input is accepted and creates a blank task |
| **Severity** | Medium |
| **Priority** | P2 |
| **Feature** | Task creation / input validation |
| **Environment** | Chrome 124, localhost:4200 |
| **Status** | Open |

### Steps to reproduce
1. Open the app.
2. Click the new-todo input field.
3. Type three or more spaces (` ` `Space` `Space` `Space`).
4. Press **Enter**.

### Expected result
No task is created; the input field is cleared or a validation hint is shown.

### Actual result
A task with an invisible/blank title is added to the list. A POST request is sent to JSONPlaceholder with `title: "   "`.

### Impact
Pollutes the task list with invisible items that cannot be identified or managed by the user.

---

## BUG-002 — No user feedback while API request is in-flight

| Field | Value |
|-------|-------|
| **ID** | BUG-002 |
| **Title** | No loading indicator shown during API calls (up to 2 s latency) |
| **Severity** | Low |
| **Priority** | P3 |
| **Feature** | UX / Async operations |
| **Environment** | All browsers, localhost:4200 |
| **Status** | Open |

### Steps to reproduce
1. Open DevTools → Network → set throttling to "Slow 3G".
2. Create a new task.

### Expected result
A spinner or button-disabled state appears while the POST request is pending.

### Actual result
The UI gives no visual feedback. The input field appears to accept a second submit before the first request resolves, potentially sending duplicate POST requests.

### Impact
Duplicate tasks can appear; users do not know whether their action was registered. JSONPlaceholder is documented to have up to 2 s latency.

---

## BUG-003 — Completed task remains visible under "Active" filter after unchecking

| Field | Value |
|-------|-------|
| **ID** | BUG-003 |
| **Title** | Un-completing a task while on "Completed" filter leaves ghost item briefly |
| **Severity** | Medium |
| **Priority** | P2 |
| **Feature** | Filtering + task completion state |
| **Environment** | Chrome 124, Firefox 125 |
| **Status** | Open |

### Steps to reproduce
1. Create a task and mark it completed.
2. Click the **Completed** filter.
3. Uncheck the completed task.

### Expected result
The task immediately disappears from the "Completed" view and moves to "Active".

### Actual result
The task stays visible in the "Completed" list until the next Angular change-detection cycle (triggered by a click elsewhere). This causes a ~200 ms window where the item appears in both filters simultaneously.

### Impact
Misleading UI state; users may double-click or re-submit, causing additional API calls.

---

## BUG-004 — Page reload destroys all user-created tasks without warning

| Field | Value |
|-------|-------|
| **ID** | BUG-004 |
| **Title** | All created/edited/deleted tasks are silently lost on page reload |
| **Severity** | High |
| **Priority** | P2 |
| **Feature** | Data persistence / UX |
| **Environment** | All browsers |
| **Status** | Open (known API limitation — UX issue) |

### Steps to reproduce
1. Create several tasks or edit existing ones.
2. Press **F5** (reload).

### Expected result
Either: (a) tasks persist, or (b) user sees a warning: *"Changes will be lost on reload."*

### Actual result
All modifications are silently discarded. The list resets to the initial JSONPlaceholder dataset with no warning.

### Impact
High user confusion. This is a known behavior of JSONPlaceholder (fake API), but the app does not communicate it. For a production app this would be Critical; here it is High because the behavior is by design but unannounced.

---

## BUG-005 — Pressing Enter to confirm edit also submits parent form

| Field | Value |
|-------|-------|
| **ID** | BUG-005 |
| **Title** | Confirming inline edit via Enter triggers an extra PUT request on some browsers |
| **Severity** | Medium |
| **Priority** | P3 |
| **Feature** | Inline editing |
| **Environment** | Firefox 125 |
| **Status** | Open |

### Steps to reproduce
1. Double-click a task label to start editing.
2. Modify the text and press **Enter**.

### Expected result
Exactly one PUT request is sent; edit mode closes.

### Actual result
In Firefox, two PUT requests are observed in the Network tab — one from the `keydown` handler and one from the `blur` event that fires immediately after. The second request is redundant and causes unnecessary API traffic.

### Impact
Doubled API usage for every edit operation in Firefox; potential throttling or rate-limiting in production environments.

---

## BUG-006 — Editing a newly created task does not update its title in the list

| Field | Value |
|-------|-------|
| **ID** | BUG-006 |
| **Title** | Title of a newly added task (id=201) does not change after inline edit |
| **Severity** | High |
| **Priority** | P1 |
| **Feature** | Inline editing + JSONPlaceholder API |
| **Environment** | Chrome 124, localhost:4200 |
| **Status** | Open |

### Steps to reproduce
1. Open the app.
2. Type `New task` in the input field and press **Enter**.
3. Wait for the task to appear at the top of the list.
4. Click the **Edit** button on that task.
5. Clear the input, type `Renamed task`, press **Enter** (or click **Save**).

### Expected result
The task title changes to `Renamed task` in the list.

### Actual result
The title stays `New task` — the list does not reflect the edit.

### Root cause
`addTask` does not send an `id` in the POST body. JSONPlaceholder always returns `id: 201` in the response regardless of the title, and this fake ID is stored in `this.tasks[0]`.

`updateTask` then sends PUT `/todos/201` and uses the response's `id` to find the task in the array:
```typescript
const index = this.tasks.findIndex(t => t.id === updatedTask.id);
if (index !== -1) this.tasks[index] = updatedTask;
```
JSONPlaceholder returns `id: 201` in the PUT response, `findIndex` finds index 0, and the assignment `this.tasks[0] = updatedTask` runs — but Angular's `*ngFor` does not detect the in-place array item replacement as a change because the object reference in `tasks[0]` changes inside the same array. Change detection is not triggered, so the DOM stays stale.

### Impact
Any task created during the session cannot be renamed — a core CRUD operation is broken for all user-created items.

---

## Severity / Priority reference

| Severity | Definition |
|----------|-----------|
| **Critical** | App crash, data loss, security breach |
| **High** | Major feature broken, significant user impact |
| **Medium** | Feature works but with degraded UX or incorrect minor behavior |
| **Low** | Cosmetic or very minor inconvenience |

| Priority | Definition |
|----------|-----------|
| **P1** | Fix before any release |
| **P2** | Fix in current sprint |
| **P3** | Fix in next sprint |
| **P4** | Nice-to-have / backlog |
