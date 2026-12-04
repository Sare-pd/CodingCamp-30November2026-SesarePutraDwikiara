// =========================================
// Local Storage Keys
// =========================================
const STORAGE_KEYS = {
  THEME: "lifeDashboard_theme",
  USER_NAME: "lifeDashboard_userName",
  POMODORO_MINUTES: "lifeDashboard_pomodoroMinutes",
  TASKS: "lifeDashboard_tasks",
  LINKS: "lifeDashboard_links",
};

// =========================================
// DOM Elements
// =========================================
const themeToggleBtn = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");
const themeLabel = document.getElementById("theme-label");

const clockEl = document.getElementById("clock");
const dateEl = document.getElementById("date");
const greetingEl = document.getElementById("greeting");
const editNameBtn = document.getElementById("edit-name-btn");
const nameForm = document.getElementById("name-form");
const nameInput = document.getElementById("name-input");
const cancelNameBtn = document.getElementById("cancel-name-btn");

const timerDisplay = document.getElementById("timer-display");
const timerStatus = document.getElementById("timer-status");
const startBtn = document.getElementById("start-btn");
const stopBtn = document.getElementById("stop-btn");
const resetBtn = document.getElementById("reset-btn");
const presetBtns = document.querySelectorAll(".preset-btn");
const customTimerForm = document.getElementById("custom-timer-form");
const customMinutesInput = document.getElementById("custom-minutes-input");

const todoForm = document.getElementById("todo-form");
const todoInput = document.getElementById("todo-input");
const todoList = document.getElementById("todo-list");
const todoEmpty = document.getElementById("todo-empty");
const taskCounter = document.getElementById("task-counter");

const linkForm = document.getElementById("link-form");
const linkNameInput = document.getElementById("link-name-input");
const linkUrlInput = document.getElementById("link-url-input");
const linksList = document.getElementById("links-list");
const linksEmpty = document.getElementById("links-empty");

// =========================================
// Application State
// =========================================
let userName = localStorage.getItem(STORAGE_KEYS.USER_NAME) || "";
let pomodoroMinutes = parseInt(localStorage.getItem(STORAGE_KEYS.POMODORO_MINUTES), 10) || 25;
let remainingSeconds = pomodoroMinutes * 60;
let timerInterval = null;
let editingTaskId = null;

let tasks = loadFromStorage(STORAGE_KEYS.TASKS, []);
let quickLinks = loadFromStorage(STORAGE_KEYS.LINKS, [
  { id: "default-1", name: "Google", url: "https://www.google.com" },
  { id: "default-2", name: "Gmail", url: "https://mail.google.com" },
  { id: "default-3", name: "Calendar", url: "https://calendar.google.com" },
]);

// =========================================
// Helpers
// =========================================
function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw !== null ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveToStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// =========================================
// Theme (Light / Dark Mode)
// =========================================
function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
  applyTheme(savedTheme);
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-mode", isDark);
  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
}

themeToggleBtn.addEventListener("click", () => {
  const isCurrentlyDark = document.body.classList.contains("dark-mode");
  applyTheme(isCurrentlyDark ? "light" : "dark");
});

// =========================================
// Clock, Date & Custom Greeting
// =========================================
function updateClockAndGreeting() {
  const now = new Date();

  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const seconds = String(now.getSeconds()).padStart(2, "0");
  clockEl.textContent = `${hours}:${minutes}:${seconds}`;

  dateEl.textContent = now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const hour = now.getHours();
  let timeGreeting = "Good Night";
  if (hour >= 5 && hour < 12) {
    timeGreeting = "Good Morning";
  } else if (hour >= 12 && hour < 17) {
    timeGreeting = "Good Afternoon";
  } else if (hour >= 17 && hour < 21) {
    timeGreeting = "Good Evening";
  }

  greetingEl.textContent = userName ? `${timeGreeting}, ${userName}` : timeGreeting;
}

editNameBtn.addEventListener("click", () => {
  nameInput.value = userName;
  nameForm.classList.remove("hidden");
  nameInput.focus();
});

cancelNameBtn.addEventListener("click", () => {
  nameForm.classList.add("hidden");
});

nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  userName = nameInput.value.trim();
  localStorage.setItem(STORAGE_KEYS.USER_NAME, userName);
  nameForm.classList.add("hidden");
  updateClockAndGreeting();
});

// =========================================
// Focus Timer (Pomodoro + Custom Duration)
// =========================================
function renderTimer() {
  const mins = String(Math.floor(remainingSeconds / 60)).padStart(2, "0");
  const secs = String(remainingSeconds % 60).padStart(2, "0");
  timerDisplay.textContent = `${mins}:${secs}`;
}

function updatePresetHighlight() {
  presetBtns.forEach((btn) => {
    const btnMins = parseInt(btn.dataset.minutes, 10);
    btn.classList.toggle("active", btnMins === pomodoroMinutes);
  });
}

function playNotificationBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio errors if blocked by browser policy
  }
}

function startTimer() {
  if (timerInterval !== null) return;
  if (remainingSeconds <= 0) {
    remainingSeconds = pomodoroMinutes * 60;
  }

  timerStatus.textContent = "Focusing";
  timerInterval = setInterval(() => {
    remainingSeconds -= 1;
    renderTimer();

    if (remainingSeconds <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerStatus.textContent = "Completed!";
      playNotificationBeep();
    }
  }, 1000);
}

function stopTimer() {
  if (timerInterval === null) return;
  clearInterval(timerInterval);
  timerInterval = null;
  timerStatus.textContent = "Paused";
}

function resetTimer() {
  stopTimer();
  remainingSeconds = pomodoroMinutes * 60;
  timerStatus.textContent = "Ready";
  renderTimer();
}

function setPomodoroDuration(minutes) {
  if (Number.isNaN(minutes) || minutes < 1 || minutes > 180) return;
  pomodoroMinutes = minutes;
  localStorage.setItem(STORAGE_KEYS.POMODORO_MINUTES, String(pomodoroMinutes));
  updatePresetHighlight();
  resetTimer();
}

startBtn.addEventListener("click", startTimer);
stopBtn.addEventListener("click", stopTimer);
resetBtn.addEventListener("click", resetTimer);

presetBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const mins = parseInt(btn.dataset.minutes, 10);
    setPomodoroDuration(mins);
  });
});

customTimerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const mins = parseInt(customMinutesInput.value, 10);
  if (mins >= 1 && mins <= 180) {
    setPomodoroDuration(mins);
    customMinutesInput.value = "";
  }
});

// =========================================
// To-Do List (Add, Edit, Toggle, Delete)
// =========================================
function renderTasks() {
  todoList.innerHTML = "";
  const completedCount = tasks.filter((t) => t.completed).length;
  taskCounter.textContent = `${completedCount}/${tasks.length} done`;
  todoEmpty.classList.toggle("hidden", tasks.length > 0);

  tasks.forEach((task) => {
    const li = document.createElement("li");
    li.className = `todo-item${task.completed ? " completed" : ""}`;

    if (editingTaskId === task.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "todo-edit-input";
      editInput.value = task.text;
      editInput.maxLength = 120;

      const actions = document.createElement("div");
      actions.className = "todo-actions";

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-primary btn-sm";
      saveBtn.textContent = "Save";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "btn btn-secondary btn-sm";
      cancelBtn.textContent = "Cancel";

      const commitEdit = () => {
        const updatedText = editInput.value.trim();
        if (updatedText) {
          task.text = updatedText;
          saveToStorage(STORAGE_KEYS.TASKS, tasks);
        }
        editingTaskId = null;
        renderTasks();
      };

      saveBtn.addEventListener("click", commitEdit);
      cancelBtn.addEventListener("click", () => {
        editingTaskId = null;
        renderTasks();
      });

      editInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commitEdit();
        } else if (e.key === "Escape") {
          editingTaskId = null;
          renderTasks();
        }
      });

      actions.append(saveBtn, cancelBtn);
      li.append(editInput, actions);
      todoList.appendChild(li);
      editInput.focus();
      return;
    }

    const leftDiv = document.createElement("div");
    leftDiv.className = "todo-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as done`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveToStorage(STORAGE_KEYS.TASKS, tasks);
      renderTasks();
    });

    const span = document.createElement("span");
    span.className = "todo-text";
    span.textContent = task.text;

    leftDiv.append(checkbox, span);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "todo-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-secondary btn-sm";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => {
      editingTaskId = task.id;
      renderTasks();
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn btn-danger btn-sm";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveToStorage(STORAGE_KEYS.TASKS, tasks);
      renderTasks();
    });

    actionsDiv.append(editBtn, deleteBtn);
    li.append(leftDiv, actionsDiv);
    todoList.appendChild(li);
  });
}

todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;

  tasks.push({
    id: generateId(),
    text,
    completed: false,
  });

  saveToStorage(STORAGE_KEYS.TASKS, tasks);
  todoInput.value = "";
  renderTasks();
});

// =========================================
// Quick Links (Add, Open, Delete)
// =========================================
function normalizeUrl(rawUrl) {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function renderLinks() {
  linksList.innerHTML = "";
  linksEmpty.classList.toggle("hidden", quickLinks.length > 0);

  quickLinks.forEach((link) => {
    const chip = document.createElement("div");
    chip.className = "link-chip";

    const anchor = document.createElement("a");
    anchor.href = link.url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.textContent = link.name;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "link-delete-btn";
    removeBtn.textContent = "×";
    removeBtn.setAttribute("aria-label", `Delete ${link.name}`);
    removeBtn.addEventListener("click", () => {
      quickLinks = quickLinks.filter((item) => item.id !== link.id);
      saveToStorage(STORAGE_KEYS.LINKS, quickLinks);
      renderLinks();
    });

    chip.append(anchor, removeBtn);
    linksList.appendChild(chip);
  });
}

linkForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = linkNameInput.value.trim();
  const url = normalizeUrl(linkUrlInput.value);
  if (!name || !url) return;

  quickLinks.push({
    id: generateId(),
    name,
    url,
  });

  saveToStorage(STORAGE_KEYS.LINKS, quickLinks);
  linkNameInput.value = "";
  linkUrlInput.value = "";
  renderLinks();
});

// =========================================
// Initialization
// =========================================
initTheme();
updateClockAndGreeting();
setInterval(updateClockAndGreeting, 1000);
updatePresetHighlight();
renderTimer();
renderTasks();
renderLinks();
