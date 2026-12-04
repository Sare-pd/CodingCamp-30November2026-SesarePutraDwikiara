# Requirements Document

## Introduction

A personal productivity dashboard for Sesare Putra Dwikiara, a student working on a CodingCamp project. The dashboard is a standalone web app built with HTML, CSS, and Vanilla JavaScript. It runs entirely in the browser with no backend — all data persists via the browser's LocalStorage API. The interface is clean and minimal, optimised for a single student user who needs four tools in one place: a greeting with live clock, a focus timer, a to-do list, and a quick-links launcher.

## Glossary

- **Dashboard**: The single-page web application described in this document.
- **Storage**: The browser's `localStorage` API used for all data persistence.
- **Timer**: The countdown component, also called the Focus Timer.
- **Task**: An individual to-do item with text, a completion state, and a unique ID.
- **Link**: A named URL entry stored in Quick Links.
- **User_Name**: The optional display name the user sets for personalised greeting.
- **Greeting**: The header section displaying the clock, date, and time-of-day salutation.
- **Theme**: The colour scheme — either `light` or `dark`.

---

## Requirements

### Requirement 1: Live Clock and Date Display

**User Story:** As a student, I want to see the current time and date at a glance, so that I can stay aware of time without switching tabs.

#### Acceptance Criteria

1. THE Dashboard SHALL display the current time in `HH:MM:SS` format, updated every second.
2. THE Dashboard SHALL display the current date formatted as weekday, month, day, and year (e.g. "Thursday, November 30, 2026").
3. WHEN the displayed second changes, THE Dashboard SHALL update the clock without a full page reload.

---

### Requirement 2: Time-of-Day Greeting

**User Story:** As a student, I want a personalised greeting that reflects the time of day, so that the dashboard feels contextual and welcoming.

#### Acceptance Criteria

1. WHEN the local hour is between 05:00 and 11:59 inclusive, THE Greeting SHALL display "Good Morning".
2. WHEN the local hour is between 12:00 and 16:59 inclusive, THE Greeting SHALL display "Good Afternoon".
3. WHEN the local hour is between 17:00 and 20:59 inclusive, THE Greeting SHALL display "Good Evening".
4. WHEN the local hour is between 21:00 and 04:59 inclusive, THE Greeting SHALL display "Good Night".
5. WHEN a User_Name is saved, THE Greeting SHALL append the User_Name to the salutation (e.g. "Good Morning, Sesare").
6. WHEN no User_Name is saved, THE Greeting SHALL display the salutation alone.

---

### Requirement 3: User Name Personalisation

**User Story:** As a student, I want to set my name so that the greeting addresses me directly.

#### Acceptance Criteria

1. THE Dashboard SHALL provide an edit control that reveals a name input form when activated.
2. WHEN the user submits the name form with a non-empty value, THE Dashboard SHALL save the trimmed name to Storage under a fixed key and update the Greeting immediately.
3. WHEN the user submits the name form with an empty value, THE Dashboard SHALL clear the saved User_Name and display the salutation without a name.
4. WHEN the user cancels the name form, THE Dashboard SHALL hide the form without changing the saved User_Name.
5. WHEN the Dashboard initialises, THE Dashboard SHALL load User_Name from Storage and display it in the Greeting.

---

### Requirement 4: Focus Timer

**User Story:** As a student, I want a countdown timer so that I can apply Pomodoro-style focused work sessions.

#### Acceptance Criteria

1. THE Dashboard SHALL display a countdown timer initialised to 25 minutes (25:00) on first load.
2. WHEN the user activates the Start control, THE Timer SHALL count down one second at a time, updating the display each second.
3. WHILE the Timer is counting down, THE Timer SHALL prevent a second concurrent countdown from starting.
4. WHEN the user activates the Stop control, THE Timer SHALL pause the countdown and retain the remaining time.
5. WHEN the user activates the Reset control, THE Timer SHALL stop any active countdown and restore the display to the currently selected duration.
6. WHEN the remaining time reaches zero, THE Timer SHALL stop automatically and indicate completion to the user.
7. WHEN the user selects a preset duration (15, 25, or 45 minutes), THE Timer SHALL reset to that duration and save the selection to Storage.
8. WHEN the user submits a custom duration between 1 and 180 minutes inclusive, THE Timer SHALL reset to that duration and save the selection to Storage.
9. IF the user submits a custom duration outside the range 1–180, THEN THE Timer SHALL ignore the submission.
10. WHEN the Dashboard initialises, THE Timer SHALL restore the last saved duration from Storage, defaulting to 25 minutes if no value is stored.

---

### Requirement 5: To-Do List — Add and Display Tasks

**User Story:** As a student, I want to add tasks to a list so that I can track what I need to accomplish.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a text input and submission control for adding new tasks.
2. WHEN the user submits the add-task form with a non-empty value, THE Dashboard SHALL append a new Task with a unique ID, the trimmed text, and a completion state of `false`, then persist the updated task list to Storage.
3. WHEN the user submits the add-task form with an empty value, THE Dashboard SHALL not add a Task and shall not modify Storage.
4. THE Dashboard SHALL display all stored tasks, showing the task text and completion state.
5. WHEN no tasks are stored, THE Dashboard SHALL display an empty-state message in place of the task list.
6. THE Dashboard SHALL display a counter showing the number of completed tasks out of the total (e.g. "2/5 done").

---

### Requirement 6: To-Do List — Edit Tasks

**User Story:** As a student, I want to edit an existing task so that I can correct mistakes or update its description.

#### Acceptance Criteria

1. WHEN the user activates the Edit control on a Task, THE Dashboard SHALL replace the task row with an inline text input pre-filled with the current task text.
2. WHEN the user saves the edit with a non-empty value, THE Dashboard SHALL update the Task text to the trimmed input value and persist the change to Storage.
3. WHEN the user saves the edit with an empty value, THE Dashboard SHALL discard the edit and restore the original task text.
4. WHEN the user cancels the edit, THE Dashboard SHALL restore the original task row without modifying Storage.
5. WHEN the user presses Enter while the edit input is focused, THE Dashboard SHALL commit the edit.
6. WHEN the user presses Escape while the edit input is focused, THE Dashboard SHALL cancel the edit.

---

### Requirement 7: To-Do List — Complete and Delete Tasks

**User Story:** As a student, I want to mark tasks as done and remove tasks I no longer need.

#### Acceptance Criteria

1. WHEN the user toggles the completion checkbox on a Task, THE Dashboard SHALL update the Task's completion state and persist the change to Storage.
2. WHEN a Task is marked complete, THE Dashboard SHALL apply a visual distinction (e.g. strikethrough) to the task text.
3. WHEN the user activates the Delete control on a Task, THE Dashboard SHALL remove the Task from the list and persist the updated list to Storage.

---

### Requirement 8: Quick Links — Add and Display

**User Story:** As a student, I want to save website shortcuts so that I can open frequently used sites quickly.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a name input, a URL input, and a submission control for adding new Links.
2. WHEN the user submits the add-link form with a non-empty name and a non-empty URL, THE Dashboard SHALL append a new Link with a unique ID, the trimmed name, and a normalised URL, then persist the updated link list to Storage.
3. WHEN the submitted URL does not begin with `http://` or `https://`, THE Dashboard SHALL prepend `https://` before saving.
4. WHEN the user submits the add-link form with an empty name or an empty URL, THE Dashboard SHALL not add a Link.
5. THE Dashboard SHALL display all stored Links as clickable elements that open the target URL in a new browser tab.
6. WHEN no links are stored, THE Dashboard SHALL display an empty-state message.
7. WHEN the Dashboard initialises, THE Dashboard SHALL load a set of default Links (Google, Gmail, Calendar) if no links are present in Storage.

---

### Requirement 9: Quick Links — Delete

**User Story:** As a student, I want to remove links I no longer use so that the Quick Links panel stays tidy.

#### Acceptance Criteria

1. WHEN the user activates the Delete control on a Link, THE Dashboard SHALL remove the Link from the list and persist the updated list to Storage.

---

### Requirement 10: Light / Dark Theme

**User Story:** As a student, I want to switch between light and dark colour schemes so that I can use the dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. THE Dashboard SHALL provide a toggle control that switches between `light` and `dark` themes.
2. WHEN the user activates the theme toggle, THE Dashboard SHALL apply the new theme immediately without a page reload.
3. WHEN the Dashboard initialises, THE Dashboard SHALL restore the last saved theme from Storage, defaulting to `light` if no value is stored.
4. WHEN a theme is applied, THE Dashboard SHALL save the theme value to Storage.

---

### Requirement 11: Data Persistence

**User Story:** As a student, I want my tasks, links, timer preference, name, and theme to survive a page refresh so that I do not lose my work.

#### Acceptance Criteria

1. THE Dashboard SHALL persist all mutable state (User_Name, theme, timer duration, tasks, links) exclusively to the browser's Storage API — no server calls are made.
2. WHEN the Dashboard initialises, THE Dashboard SHALL restore all persisted state from Storage before rendering any interactive components.
3. IF Storage is unavailable or returns malformed data for a key, THEN THE Dashboard SHALL fall back to the documented default value for that key without throwing an unhandled error.

---

### Requirement 12: Responsive Layout

**User Story:** As a student, I want the dashboard to be usable on both desktop and mobile screens so that I can access it from any device.

#### Acceptance Criteria

1. THE Dashboard SHALL display the timer and to-do list in a two-column grid on viewports wider than 768 px.
2. WHEN the viewport width is 768 px or narrower, THE Dashboard SHALL collapse the two-column grid to a single column.
3. WHEN the viewport width is 768 px or narrower, THE Dashboard SHALL reflow the Quick Links add-form into a single column.
