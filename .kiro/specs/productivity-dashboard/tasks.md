# Implementation Plan: Productivity Dashboard

## Overview

Implement a client-side-only single-page productivity dashboard using plain HTML, a single CSS file (`css/style.css`), and a single JavaScript file (`js/app.js`). No build tools, no external dependencies, no server. All mutable state persists in `localStorage`. The implementation follows the architecture described in `design.md` and satisfies every acceptance criterion in `requirements.md`.

## Tasks

- [ ] 1. Scaffold HTML structure and CSS base
  - Write the complete `index.html` with all required sections: header card (clock, date, greeting, name form, theme toggle), main grid (timer card, to-do card), and quick-links card.
  - Add CSS custom properties for light and dark themes to `css/style.css` (`:root` and `body.dark-mode`).
  - Add reset, base body styles, layout (`.dashboard` flex column, `.main-grid` two-column grid), and `.hidden` utility class.
  - Add responsive breakpoint: at `max-width: 768px`, collapse `.main-grid` to single column and reflow `.link-form` to single column.
  - _Requirements: 1.1, 1.2, 12.1, 12.2, 12.3_

- [ ] 2. Implement storage helpers and application bootstrap
  - [ ] 2.1 Write `STORAGE_KEYS` constant, `loadFromStorage(key, fallback)`, `saveToStorage(key, value)`, and `generateId()` in `js/app.js`.
    - `loadFromStorage` must wrap `JSON.parse` in a `try/catch` and return `fallback` on any error.
    - `saveToStorage` must call `localStorage.setItem` with `JSON.stringify`.
    - _Requirements: 11.1, 11.2, 11.3_

  - [ ]* 2.2 Write property test for storage serialisation round-trip
    - **Property 10: Storage serialisation round-trip**
    - **Validates: Requirements 11.1, 11.2**
    - Use fast-check via CDN; run in a test harness HTML page.
    - Tag comment: `Feature: productivity-dashboard, Property 10: Storage serialisation round-trip`

- [ ] 3. Implement theme toggle
  - [ ] 3.1 Write `initTheme()` and `applyTheme(theme)` functions; wire `#theme-toggle` click listener.
    - `applyTheme` must toggle `body.dark-mode`, update `#theme-icon` and `#theme-label`, and persist the value under `lifeDashboard_theme`.
    - `initTheme` must read Storage and call `applyTheme`, defaulting to `"light"`.
    - _Requirements: 10.1, 10.2, 10.3, 10.4_

  - [ ]* 3.2 Write unit tests for theme toggle
    - Test that `applyTheme("dark")` adds `dark-mode` class and saves `"dark"` to Storage.
    - Test that `applyTheme("light")` removes `dark-mode` class and saves `"light"` to Storage.
    - Test that `initTheme()` with no stored value defaults to `"light"`.
    - _Requirements: 10.3, 10.4_

- [ ] 4. Implement live clock, date display, and greeting
  - [ ] 4.1 Write `updateClockAndGreeting()` and start the 1-second `setInterval`.
    - Clock must render `HH:MM:SS` with zero-padding into `#clock`.
    - Date must render weekday + month + day + year into `#date` via `toLocaleDateString`.
    - Salutation must follow the four time-of-day buckets (05–11 → Morning, 12–16 → Afternoon, 17–20 → Evening, 21–04 → Night).
    - If `userName` is non-empty, append it to the salutation.
    - _Requirements: 1.1, 1.2, 1.3, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [ ]* 4.2 Write property test for greeting salutation coverage
    - **Property 8: Greeting salutation coverage**
    - **Validates: Requirements 2.1, 2.2, 2.3, 2.4**
    - Tag comment: `Feature: productivity-dashboard, Property 8: Greeting salutation coverage`

  - [ ] 4.3 Wire user-name personalisation form.
    - `#edit-name-btn` click must reveal `#name-form` and pre-fill `#name-input` with the current name.
    - `#name-form` submit with non-empty value must trim, save to Storage, hide form, and re-run `updateClockAndGreeting`.
    - `#name-form` submit with empty value must clear `userName` from Storage and update greeting.
    - `#cancel-name-btn` click must hide form without changing Storage.
    - On init, load `userName` from Storage and call `updateClockAndGreeting`.
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

  - [ ]* 4.4 Write unit tests for name personalisation
    - Test that submitting a non-empty name saves the trimmed value and updates greeting text.
    - Test that submitting an empty name clears the name and shows greeting without a name.
    - Test that Cancel hides the form without altering Storage.
    - _Requirements: 3.2, 3.3, 3.4_

- [ ] 5. Checkpoint — Ensure all tests pass and clock/greeting/theme work correctly
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 6. Implement Focus Timer
  - [ ] 6.1 Write `renderTimer()`, `updatePresetHighlight()`, `startTimer()`, `stopTimer()`, `resetTimer()`, and `setPomodoroDuration(minutes)`.
    - Timer display initialises to the last saved duration (default 25 min) on page load.
    - `startTimer` guards against double-start; updates status badge to "Focusing".
    - `stopTimer` clears interval, sets status to "Paused".
    - `resetTimer` calls `stopTimer`, restores `remainingSeconds` to `pomodoroMinutes × 60`, sets status to "Ready".
    - When countdown reaches zero, clear interval, set status to "Completed!", call `playNotificationBeep`.
    - `setPomodoroDuration` rejects values outside `[1, 180]`; saves valid value to Storage and calls `resetTimer`.
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8, 4.9, 4.10_

  - [ ]* 6.2 Write property test for timer duration persistence
    - **Property 9: Timer duration persistence**
    - **Validates: Requirements 4.7, 4.8**
    - Tag comment: `Feature: productivity-dashboard, Property 9: Timer duration persistence`

  - [ ] 6.3 Write `playNotificationBeep()` using the Web Audio API.
    - Wrap in `try/catch`; silently swallow errors from autoplay policy.
    - _Requirements: 4.6_

  - [ ] 6.4 Wire timer event listeners: `#start-btn`, `#stop-btn`, `#reset-btn`, `.preset-btn` buttons, `#custom-timer-form` submit.
    - Custom form submit must parse the input, reject values outside `[1, 180]`, and clear the input on success.
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 4.7, 4.8, 4.9_

  - [ ]* 6.5 Write unit tests for the Focus Timer
    - Test that `setPomodoroDuration(0)` and `setPomodoroDuration(181)` are rejected without side effects.
    - Test that Start → Stop preserves `remainingSeconds`.
    - Test that Reset restores display to full duration.
    - Test that timer status reaches "Completed!" when countdown reaches zero.
    - _Requirements: 4.4, 4.5, 4.6, 4.9_

- [ ] 7. Implement To-Do List
  - [ ] 7.1 Write `renderTasks()` and wire the `#todo-form` submit handler.
    - Add-task: trim input; skip if empty; push `{ id, text, completed: false }` to `tasks`; persist; re-render.
    - Render: build `<li>` elements with checkbox, text span, Edit button, Delete button.
    - Completed tasks must have `class="todo-item completed"` to trigger strikethrough styling.
    - Show `#todo-empty` when `tasks` is empty; hide it otherwise.
    - Update `#task-counter` with `"X/Y done"` on every render.
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 7.2_

  - [ ]* 7.2 Write property test for task addition round-trip
    - **Property 1: Task addition round-trip**
    - **Validates: Requirements 5.2**
    - Tag comment: `Feature: productivity-dashboard, Property 1: Task addition round-trip`

  - [ ]* 7.3 Write property test for whitespace task rejection
    - **Property 2: Whitespace task rejection**
    - **Validates: Requirements 5.3**
    - Tag comment: `Feature: productivity-dashboard, Property 2: Whitespace task rejection`

  - [ ] 7.4 Implement inline edit mode in `renderTasks()`.
    - Edit button sets `editingTaskId`; re-render replaces the row with an `<input>` pre-filled with current text.
    - Save with non-empty value: update `task.text`, persist, clear `editingTaskId`, re-render.
    - Save with empty value: discard edit, restore original row, do not write Storage.
    - Cancel: clear `editingTaskId`, re-render without Storage write.
    - Enter key commits the edit; Escape key cancels the edit.
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6_

  - [ ]* 7.5 Write property test for task edit round-trip
    - **Property 4: Task edit round-trip**
    - **Validates: Requirements 6.2**
    - Tag comment: `Feature: productivity-dashboard, Property 4: Task edit round-trip`

  - [ ] 7.6 Wire task completion toggle and delete button in `renderTasks()`.
    - Checkbox change: flip `task.completed`, persist, re-render.
    - Delete button: filter `tasks` by id, persist, re-render.
    - _Requirements: 7.1, 7.3_

  - [ ]* 7.7 Write property test for task deletion
    - **Property 3: Task deletion removes the task**
    - **Validates: Requirements 7.3**
    - Tag comment: `Feature: productivity-dashboard, Property 3: Task deletion removes the task`

- [ ] 8. Checkpoint — Ensure all tests pass and to-do list works end-to-end
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 9. Implement Quick Links
  - [ ] 9.1 Write `normalizeUrl(rawUrl)` and `renderLinks()`, and wire the `#link-form` submit handler.
    - `normalizeUrl`: return `""` for blank input; prepend `https://` if the URL does not start with `http://` or `https://`.
    - Add-link: trim name and normalize URL; skip if either is empty; push `{ id, name, url }` to `quickLinks`; persist; re-render.
    - Render: build `.link-chip` elements with an `<a target="_blank" rel="noopener noreferrer">` and a delete button.
    - Show `#links-empty` when `quickLinks` is empty; hide otherwise.
    - On init, seed default links (Google, Gmail, Calendar) only when Storage contains no link data.
    - _Requirements: 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_

  - [ ]* 9.2 Write property test for URL normalisation
    - **Property 5: URL normalisation**
    - **Validates: Requirements 8.3**
    - Tag comment: `Feature: productivity-dashboard, Property 5: URL normalisation`

  - [ ]* 9.3 Write property test for link addition round-trip
    - **Property 6: Link addition round-trip**
    - **Validates: Requirements 8.2**
    - Tag comment: `Feature: productivity-dashboard, Property 6: Link addition round-trip`

  - [ ] 9.4 Wire link delete button in `renderLinks()`.
    - Delete: filter `quickLinks` by id, persist, re-render.
    - _Requirements: 9.1_

  - [ ]* 9.5 Write property test for link deletion
    - **Property 7: Link deletion removes the link**
    - **Validates: Requirements 9.1**
    - Tag comment: `Feature: productivity-dashboard, Property 7: Link deletion removes the link`

- [ ] 10. Wire initialisation sequence and integrate all components
  - [ ] 10.1 Add the bottom-of-file initialisation block to `js/app.js`.
    - Call in order: `initTheme()`, `updateClockAndGreeting()`, `setInterval(updateClockAndGreeting, 1000)`, `updatePresetHighlight()`, `renderTimer()`, `renderTasks()`, `renderLinks()`.
    - Ensure all state variables (`userName`, `pomodoroMinutes`, `remainingSeconds`, `tasks`, `quickLinks`) are loaded from Storage before any render call.
    - _Requirements: 11.2, 4.10, 3.5, 10.3_

  - [ ]* 10.2 Write unit tests for initialisation and error handling
    - Test that `loadFromStorage` returns the fallback when Storage contains malformed JSON.
    - Test that all defaults are restored when Storage is empty.
    - Test that default links are seeded only when Storage has no link data.
    - _Requirements: 11.3, 8.7_

- [ ] 11. Final checkpoint — Ensure all tests pass and full dashboard is functional
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP delivery.
- Property tests use **fast-check** loaded via CDN into a separate test harness HTML page; no bundler is required.
- Each property test task references its property number and the requirements clause it validates.
- All implementation is confined to `index.html`, `css/style.css`, and `js/app.js` — no additional source files.
- The responsive breakpoint (768 px) is handled entirely in CSS; no JavaScript media-query logic is needed.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["2.2"] },
    { "id": 3, "tasks": ["3.1"] },
    { "id": 4, "tasks": ["3.2", "4.1"] },
    { "id": 5, "tasks": ["4.2", "4.3"] },
    { "id": 6, "tasks": ["4.4", "6.1"] },
    { "id": 7, "tasks": ["5"] },
    { "id": 8, "tasks": ["6.2", "6.3", "6.4"] },
    { "id": 9, "tasks": ["6.5", "7.1"] },
    { "id": 10, "tasks": ["7.2", "7.3", "7.4"] },
    { "id": 11, "tasks": ["7.5", "7.6"] },
    { "id": 12, "tasks": ["7.7", "8"] },
    { "id": 13, "tasks": ["9.1"] },
    { "id": 14, "tasks": ["9.2", "9.3", "9.4"] },
    { "id": 15, "tasks": ["9.5", "10.1"] },
    { "id": 16, "tasks": ["10.2"] },
    { "id": 17, "tasks": ["11"] }
  ]
}
```
