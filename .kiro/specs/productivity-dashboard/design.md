# Design Document

## Overview

The productivity dashboard is a client-side-only single-page application (SPA) built with plain HTML, a single CSS file, and a single JavaScript file. There is no server, no build pipeline, and no external dependencies. All mutable state is persisted in the browser's `localStorage` API and restored on every page load.

The UI consists of four sections arranged vertically in a flex column:

1. **Header card** — live clock, date, time-of-day greeting, optional user name, theme toggle.
2. **Main grid** — two-column layout (desktop) collapsing to one column (≤ 768 px) containing the Focus Timer card and the To-Do List card side by side.
3. **Quick Links card** — full-width strip for saved URL shortcuts.

The application is already implemented in `js/app.js` and `css/style.css`. This design document describes the intended architecture so future contributors understand the system's structure and correctness contract.

---

## Architecture

The app uses a **plain-module pattern** inside a single script file. There is no module bundler; the entire application lives in one IIFE-like sequence of declarations followed by imperative initialization calls at the bottom of `app.js`.

### High-level flow

```mermaid
flowchart TD
    Load["Page Load (DOMContentLoaded-equivalent)"]
    Load --> InitTheme["initTheme()\nRead theme from localStorage"]
    Load --> InitClock["updateClockAndGreeting()\nStart 1-second interval"]
    Load --> InitTimer["renderTimer()\nupdatePresetHighlight()"]
    Load --> InitTasks["renderTasks()"]
    Load --> InitLinks["renderLinks()"]

    InitTheme --> DOM1["Apply CSS class & icon"]
    InitClock --> DOM2["Update #clock, #date, #greeting every 1 s"]
    InitTimer --> DOM3["Render timer display & preset buttons"]
    InitTasks --> DOM4["Render <ul> task items"]
    InitLinks --> DOM5["Render link chips"]

    UserAction["User interaction\n(click / submit / keydown)"] --> EventHandler
    EventHandler --> StateUpdate["Mutate in-memory state array"]
    StateUpdate --> Persist["saveToStorage(key, value)"]
    StateUpdate --> Rerender["renderTasks() / renderLinks() / renderTimer()"]
```

### Key architectural decisions

| Decision | Choice | Rationale |
|---|---|---|
| Framework | None (Vanilla JS) | Zero-dependency constraint; student project context. |
| State location | In-memory arrays + localStorage | No reactive framework; re-render on every mutation is acceptable for this dataset size. |
| Rendering | Imperative DOM manipulation | Avoids virtual DOM overhead; simple enough that full re-renders of small lists are fast. |
| Timer | `setInterval(fn, 1000)` | Standard browser countdown; no worker needed for this duration range. |
| ID generation | `Date.now().toString(36) + random` | Collision-resistant, no crypto dependency required. |
| Audio notification | Web Audio API (oscillator) | No external audio file; works offline; silently degrades if blocked by autoplay policy. |

---

## Components and Interfaces

Each logical block below corresponds to a named section of `js/app.js`.

### 1. Storage Helpers

```
loadFromStorage(key: string, fallback: T): T
saveToStorage(key: string, value: T): void
generateId(): string
```

- `loadFromStorage` wraps `JSON.parse(localStorage.getItem(key))` in a try/catch, returning `fallback` on any error.
- `saveToStorage` wraps `localStorage.setItem(key, JSON.stringify(value))`.
- All other components call these two functions — no component touches `localStorage` directly.

### 2. Theme Component

```
initTheme(): void          // reads Storage, calls applyTheme
applyTheme(theme: string): void  // toggles body.dark-mode class, updates icon/label, writes Storage
```

Event source: `#theme-toggle` click.

### 3. Clock / Greeting Component

```
updateClockAndGreeting(): void
```

Reads `new Date()` on every call. Derives:
- `HH:MM:SS` string → `#clock`
- Locale date string → `#date`
- Time-of-day bucket → salutation prefix
- Appends `userName` if non-empty → `#greeting`

Runs once at startup, then every 1 000 ms via `setInterval`.

Name editing is handled by three event listeners (`#edit-name-btn`, `#cancel-name-btn`, `#name-form submit`) that show/hide `#name-form` and write `userName` to Storage.

### 4. Focus Timer Component

```
startTimer(): void
stopTimer(): void
resetTimer(): void
setPomodoroDuration(minutes: number): void
renderTimer(): void
updatePresetHighlight(): void
playNotificationBeep(): void
```

Internal state variables:

| Variable | Type | Purpose |
|---|---|---|
| `pomodoroMinutes` | number | Currently selected duration in minutes |
| `remainingSeconds` | number | Countdown state; decremented each tick |
| `timerInterval` | number \| null | Return value of `setInterval`; `null` when stopped |

Event sources: `#start-btn`, `#stop-btn`, `#reset-btn`, `.preset-btn` buttons, `#custom-timer-form` submit.

### 5. To-Do List Component

```
renderTasks(): void
```

Operates on the `tasks` array (in-memory). Each task object: `{ id, text, completed }`.

The component handles four mutations:
- **Add** — push to `tasks`, persist, re-render.
- **Edit** — replace task row with inline `<input>`; on save, update `task.text`, persist, re-render.
- **Toggle complete** — flip `task.completed`, persist, re-render.
- **Delete** — filter out by `id`, persist, re-render.

An `editingTaskId` variable tracks which task (if any) is currently in edit mode.

### 6. Quick Links Component

```
renderLinks(): void
normalizeUrl(rawUrl: string): string
```

Operates on the `quickLinks` array. Each link object: `{ id, name, url }`.

`normalizeUrl` prepends `https://` if the input does not already start with `http://` or `https://`.

---

## Data Models

### Task

```json
{
  "id": "string — collision-resistant identifier (base-36 timestamp + random)",
  "text": "string — trimmed, 1–120 characters",
  "completed": "boolean"
}
```

Storage key: `lifeDashboard_tasks`. Serialized as a JSON array.

### Link

```json
{
  "id": "string — same generation strategy as Task.id",
  "name": "string — trimmed, 1–30 characters",
  "url": "string — always starts with http:// or https://"
}
```

Storage key: `lifeDashboard_links`. Serialized as a JSON array.

Default seed (applied only when Storage contains no link data):

```json
[
  { "id": "default-1", "name": "Google",   "url": "https://www.google.com" },
  { "id": "default-2", "name": "Gmail",    "url": "https://mail.google.com" },
  { "id": "default-3", "name": "Calendar", "url": "https://calendar.google.com" }
]
```

### Scalar values in Storage

| Key | Type | Default |
|---|---|---|
| `lifeDashboard_theme` | `"light"` \| `"dark"` | `"light"` |
| `lifeDashboard_userName` | string | `""` (empty = no name) |
| `lifeDashboard_pomodoroMinutes` | numeric string | `"25"` |

### Storage key registry

All keys are defined in the `STORAGE_KEYS` constant object in `app.js`, making them the single source of truth. No magic strings appear elsewhere.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Task addition round-trip

*For any* non-empty task description string, adding it to the task list and then reading `localStorage` for the tasks key must yield an array whose last element has `text` equal to the trimmed description and `completed` equal to `false`.

**Validates: Requirements 5.2**

### Property 2: Whitespace task rejection

*For any* string composed entirely of whitespace characters (spaces, tabs, newlines), submitting it as a new task must leave the task array unchanged and must not write a new entry to `localStorage`.

**Validates: Requirements 5.3**

### Property 3: Task deletion removes the task

*For any* task list and any task ID present in that list, deleting the task with that ID must produce a list that contains no element with that ID, and the updated list must be persisted to `localStorage`.

**Validates: Requirements 7.3**

### Property 4: Task edit round-trip

*For any* existing task and any non-empty replacement text, saving the edit must update the task's `text` to the trimmed replacement and persist the updated tasks array to `localStorage`, leaving all other tasks unchanged.

**Validates: Requirements 6.2**

### Property 5: URL normalisation

*For any* URL string that does not begin with `http://` or `https://`, `normalizeUrl` must return a string that begins with `https://` and ends with the original trimmed input.

**Validates: Requirements 8.3**

### Property 6: Link addition round-trip

*For any* non-empty name and non-empty URL, adding a link and then reading `localStorage` for the links key must yield an array containing an element whose `name` equals the trimmed name and whose `url` equals the normalised URL.

**Validates: Requirements 8.2**

### Property 7: Link deletion removes the link

*For any* link list and any link ID present in that list, deleting that link must produce a list that contains no element with that ID, and the updated list must be persisted to `localStorage`.

**Validates: Requirements 9.1**

### Property 8: Greeting salutation coverage

*For any* hour value in `[0, 23]`, `updateClockAndGreeting` must produce a greeting string that starts with exactly one of "Good Morning", "Good Afternoon", "Good Evening", or "Good Night" — no hour is left unclassified.

**Validates: Requirements 2.1, 2.2, 2.3, 2.4**

### Property 9: Timer duration persistence

*For any* valid duration in `[1, 180]` minutes set via preset or custom form, `localStorage` must subsequently contain that value under `lifeDashboard_pomodoroMinutes`, and `remainingSeconds` must equal `duration × 60`.

**Validates: Requirements 4.7, 4.8**

### Property 10: Storage serialisation round-trip

*For any* tasks array or links array, calling `saveToStorage` followed by `loadFromStorage` with the same key must return an array that is deeply equal to the original.

**Validates: Requirements 11.1, 11.2**

---

## Error Handling

### localStorage unavailable or corrupted

`loadFromStorage` wraps every read in a try/catch. If `JSON.parse` throws (malformed data) or `localStorage` is blocked (private-browsing quota exceeded), the function returns the caller-supplied `fallback` value. The app continues to function as a stateless session — data just will not persist. No error is surfaced to the user and no unhandled rejection is thrown (Requirement 11.3).

### Web Audio API blocked

`playNotificationBeep` is wrapped in a try/catch. If the browser's autoplay policy blocks `AudioContext` creation (common on mobile Safari before a user gesture), the error is silently swallowed. The timer still stops and updates its status text — the beep is a progressive enhancement.

### Invalid custom timer input

`setPomodoroDuration` checks `Number.isNaN(minutes) || minutes < 1 || minutes > 180` and returns early without side effects. The HTML `<input min="1" max="180">` provides a first line of defence; the JS guard handles programmatic misuse (Requirement 4.9).

### Empty task / link submission

Both add-forms use `required` attributes on their inputs and trim the value before acting. The JS handlers return early when the trimmed string is empty, preventing zero-length records from reaching Storage (Requirements 5.3, 8.4).

### Edit with empty value

If the user saves an edit with a whitespace-only value, the edit is silently discarded and the original text is restored — Storage is not written (Requirement 6.3).

### URL with missing scheme

`normalizeUrl` returns an empty string for a blank input, letting the calling code's `if (!name || !url)` guard block the submission. For non-empty inputs it prepends `https://` only when the scheme is absent (Requirement 8.3).

---

## Testing Strategy

### Approach

This is a no-build-tool, single-file browser application. Automated test execution therefore relies on a lightweight runner that can import individual pure functions from `app.js` or be injected into a test harness HTML page. The recommended approach is to extract the pure-function layer (storage helpers, `normalizeUrl`, `setPomodoroDuration` logic, greeting bucket logic) into testable units without altering the production code structure.

PBT is applicable here because the core logic — data transformations, storage serialization, URL normalization, greeting classification — consists of pure functions whose correctness should hold across a wide range of inputs. The recommended library is **[fast-check](https://github.com/dubzzz/fast-check)** (browser-compatible via CDN, no bundler required).

### Unit Tests

Unit tests cover specific examples, edge cases, and integration points:

| Test | Requirement |
|---|---|
| Clock renders `HH:MM:SS` with zero-padded values | 1.1 |
| Date renders weekday + month + day + year | 1.2 |
| Greeting shows "Good Morning" at 05:00 and 11:59 | 2.1 |
| Greeting shows "Good Night" at 00:00 and 04:59 | 2.4 |
| Greeting appends name when `userName` is non-empty | 2.5 |
| Submitting name form saves trimmed value and updates greeting | 3.2 |
| Submitting name form with empty value clears the name | 3.3 |
| Timer display initialises to `25:00` | 4.1 |
| Start → Stop preserves remaining seconds | 4.4 |
| Timer reaches 00:00 and sets status to "Completed!" | 4.6 |
| Preset 15/25/45 resets timer and saves to Storage | 4.7 |
| Custom value 0 and 181 are rejected | 4.9 |
| Adding a task clears the input field | 5.1 |
| Empty-state message shown when tasks array is empty | 5.5 |
| Task counter shows "2/5 done" for two completed tasks | 5.6 |
| Edit → Escape restores original text without Storage write | 6.6 |
| Edit → Enter commits the change | 6.5 |
| Completed task has strikethrough styling | 7.2 |
| Default links (Google, Gmail, Calendar) seed on first load | 8.7 |
| Link opens in `target="_blank"` with `rel="noopener noreferrer"` | 8.5 |
| Theme toggle applies `dark-mode` class and saves to Storage | 10.1–10.4 |
| `loadFromStorage` returns fallback when Storage contains `"not json"` | 11.3 |

### Property-Based Tests

Each property test must run a **minimum of 100 iterations** (fast-check default). Each test must include a tag comment referencing the property it implements.

| Test tag | Property |
|---|---|
| `Feature: productivity-dashboard, Property 1: Task addition round-trip` | Property 1 |
| `Feature: productivity-dashboard, Property 2: Whitespace task rejection` | Property 2 |
| `Feature: productivity-dashboard, Property 3: Task deletion removes the task` | Property 3 |
| `Feature: productivity-dashboard, Property 4: Task edit round-trip` | Property 4 |
| `Feature: productivity-dashboard, Property 5: URL normalisation` | Property 5 |
| `Feature: productivity-dashboard, Property 6: Link addition round-trip` | Property 6 |
| `Feature: productivity-dashboard, Property 7: Link deletion removes the link` | Property 7 |
| `Feature: productivity-dashboard, Property 8: Greeting salutation coverage` | Property 8 |
| `Feature: productivity-dashboard, Property 9: Timer duration persistence` | Property 9 |
| `Feature: productivity-dashboard, Property 10: Storage serialisation round-trip` | Property 10 |

### Responsive Layout Tests

Manual or automated visual tests (e.g., Playwright viewport resize):

- At 1024 px width: timer card and to-do card are side by side.
- At 767 px width: both cards stack in a single column; link form collapses to single column.
- These are snapshot / visual regression tests, not property-based tests (Requirement 12).

### Cross-Browser Smoke Tests

Run the following manual checks in Chrome, Firefox, Edge, and Safari:

1. Page loads, clock ticks, greeting is correct for time of day.
2. Timer counts down and beeps (or silently completes) at zero.
3. Tasks persist across a hard reload (`Ctrl+Shift+R`).
4. Links persist across a hard reload.
5. Theme preference persists across a hard reload.
6. `localStorage` cleared → all defaults restored, no errors in console.
