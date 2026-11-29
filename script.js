const STORAGE_KEY = "studyflow_tasks_v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentFilter = "all";

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTasks() {
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  taskList.innerHTML = "";
  emptyState.style.display = visibleTasks.length ? "none" : "block";

  visibleTasks.forEach(task => {
    const item = document.createElement("article");
    item.className = `task-item ${task.completed ? "done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.name} as completed`);
    checkbox.addEventListener("change", () => {
      task.completed = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const info = document.createElement("div");
    info.className = "task-info";
    const name = document.createElement("span");
    name.className = "task-name";
    name.textContent = task.name;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const priority = document.createElement("span");
    priority.className = `priority ${task.priority}`;
    priority.textContent = `${task.priority} priority`;
    const created = document.createElement("small");
    created.textContent = task.createdAt;
    meta.append(priority, created);
    info.append(name, meta);

    const remove = document.createElement("button");
    remove.className = "delete-button";
    remove.type = "button";
    remove.textContent = "×";
    remove.title = "Delete task";
    remove.setAttribute("aria-label", `Delete ${task.name}`);
    remove.addEventListener("click", () => {
      tasks = tasks.filter(entry => entry.id !== task.id);
      saveTasks();
      renderTasks();
    });

    item.append(checkbox, info, remove);
    taskList.appendChild(item);
  });

  updateStats();
}

function updateStats() {
  const completed = tasks.filter(task => task.completed).length;
  const pending = tasks.length - completed;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  document.getElementById("totalCount").textContent = tasks.length;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("pendingCount").textContent = pending;
  document.getElementById("progressValue").textContent = `${progress}%`;
  document.getElementById("progressFill").style.width = `${progress}%`;
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const name = taskInput.value.trim();
  if (!name) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: Date.now(),
    name,
    priority: priorityInput.value,
    completed: false,
    createdAt: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short" })
  });

  saveTasks();
  taskForm.reset();
  priorityInput.value = "Medium";
  taskInput.focus();
  renderTasks();
});

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach(btn => btn.classList.remove("active"));
    button.classList.add("active");
    renderTasks();
  });
});

document.getElementById("themeToggle").addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  document.getElementById("themeToggle").textContent = isDark ? "☀" : "☾";
  localStorage.setItem("studyflow_theme", isDark ? "dark" : "light");
});

function showDate() {
  const now = new Date();
  const fullDate = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const shortDate = now.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  document.getElementById("todayLabel").textContent = fullDate;
  document.getElementById("taskDate").textContent = shortDate;
  document.getElementById("year").textContent = now.getFullYear();
}

if (localStorage.getItem("studyflow_theme") === "dark") {
  document.body.classList.add("dark");
  document.getElementById("themeToggle").textContent = "☀";
}

showDate();
renderTasks();
