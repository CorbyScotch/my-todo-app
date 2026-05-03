const typeTask = document.querySelector("#task-input");
const addBtn = document.querySelector("#add-btn");
const allTab = document.querySelector("#all-tab");
const activeTab = document.querySelector("#active-tab");
const completedTab = document.querySelector("#completed-tab");
const contentSpace = document.querySelector("#content-div");
const emptySpace = document.querySelector("#empty-div");
const clearCompletedTasks = document.querySelector("#clear-btn");
const itemLeft = document.querySelector("#item-count");

let allTasks = JSON.parse(localStorage.getItem("alltasks")) || [];
let currentFilter = "all"; // Track which tab is active

loadAllTasks();

// date
const date = new Date();
const formatted = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
document.querySelector("#date").textContent = formatted.format(date);

typeTask.addEventListener("keydown", addTaskViaInput);
addBtn.addEventListener("click", addTaskViaInput);

document.querySelector(".navigate").addEventListener("click", currentTab);

contentSpace.addEventListener("click", (e) => {
  const checkedTask = e.target.parentElement.parentElement;
  const found = allTasks.find((x) => x.id == checkedTask.dataset.id);
  if (found) {
    found.completed = e.target.checked;
    saveAllTasks();
    // Re-render current tab to show real-time updates
    renderTasks(currentFilter);
  }
});

allTab.addEventListener("click", showAllTab);
activeTab.addEventListener("click", showActiveTab);
completedTab.addEventListener("click", showCompletedTab);

clearCompletedTasks.addEventListener("click", clearCompleted);

// FUNCTIONS
function addTaskViaInput(e) {
  if (typeTask.value.length <= 0) return;

  if (e.key === "Enter" || e.type === "click") {
    const newItem = {
      id: Date.now(),
      text: typeTask.value,
      completed: false,
    };

    const newTask = createTask(newItem);

    allTasks.push(newItem); // save the created item's data
    saveAllTasks();

    emptySpace.style.display = "none";
    contentSpace.appendChild(newTask);
    typeTask.value = "";
  }
}

function createTask(toDo) {
  const task = document.createElement("div");
  task.classList.add("task-container");

  const taskContent = document.createElement("div");
  taskContent.classList.add("check-content-div");

  const tickTask = document.createElement("input");
  tickTask.type = "checkbox";
  tickTask.classList.add("checkbox");
  const activityDescription = document.createElement("span");
  activityDescription.textContent = toDo.text;

  taskContent.appendChild(tickTask);
  taskContent.appendChild(activityDescription);

  const removeTask = document.createElement("button");
  removeTask.classList.add("fas", "fa-times", "close-task");

  task.appendChild(taskContent);
  task.appendChild(removeTask);

  removeTask.addEventListener("click", () => {
    allTasks = allTasks.filter(
      (x) => x.id != removeTask.parentElement.dataset.id,
    );

    saveAllTasks();
    // Preserve empty div by only removing tasks
    const taskContainers = contentSpace.querySelectorAll(".task-container");
    taskContainers.forEach((task) => task.remove());

    // Check if we need to show empty state
    if (allTasks.length === 0) {
      emptySpace.style.display = "flex";
    }
  });
  task.dataset.id = toDo.id;

  return task;
}

function saveAllTasks() {
  localStorage.setItem("alltasks", JSON.stringify(allTasks));
  itemCount();
}

function loadAllTasks() {
  // call when page refreshed
  const saved = JSON.parse(localStorage.getItem("alltasks")) || [];
  if (saved.length === 0) {
    emptySpace.style.display = "flex";
  } else {
    emptySpace.style.display = "none";
    saved.forEach((x) => {
      if (x.completed === true) {
        const createdTask = createTask(x);
        createdTask.firstElementChild.firstElementChild.checked = true;
        contentSpace.appendChild(createdTask);
      } else contentSpace.appendChild(createTask(x));
    });
  }
  itemCount();
}

function currentTab(e) {
  const clickedTab = e.target;
  const tabs = [allTab, activeTab, completedTab];

  if (!tabs.includes(clickedTab)) return; // Only proceed if a tab was clicked

  tabs.forEach((tab) => tab.classList.remove("active"));
  clickedTab.classList.add("active");

  // Update current filter
  if (clickedTab.id === "all-tab") currentFilter = "all";
  else if (clickedTab.id === "active-tab") currentFilter = "active";
  else if (clickedTab.id === "completed-tab") currentFilter = "completed";
}

function renderTasks(filter = "all") {
  // Clear only task containers, not the empty div
  const taskContainers = contentSpace.querySelectorAll(".task-container");
  taskContainers.forEach((task) => task.remove());

  const filteredTasks = allTasks.filter(
    (task) =>
      filter === "all" ||
      (filter === "active" && !task.completed) ||
      (filter === "completed" && task.completed),
  );

  if (filteredTasks.length === 0) {
    emptySpace.style.display = "flex";
  } else {
    emptySpace.style.display = "none";
    filteredTasks.forEach((task) => {
      const createdTask = createTask(task);
      if (task.completed) {
        createdTask.firstElementChild.firstElementChild.checked = true;
      }
      contentSpace.appendChild(createdTask);
    });
  }
}

function showAllTab() {
  renderTasks("all");
}

function showCompletedTab() {
  renderTasks("completed");
}

function showActiveTab() {
  renderTasks("active");
}

function clearCompleted() {
  allTasks = allTasks.filter((x) => x.completed === false);

  saveAllTasks();
  // Remove only completed tasks from DOM
  const taskContainers = contentSpace.querySelectorAll(".task-container");
  taskContainers.forEach((task) => {
    const isCompleted = task.querySelector(".checkbox").checked;
    if (isCompleted) {
      task.remove();
    }
  });

  if (allTasks.length === 0) {
    emptySpace.style.display = "flex";
  }
}

function itemCount() {
  const remainingTasks = allTasks.filter((x) => x.completed === false);

  itemLeft.textContent = `${remainingTasks.length} item${remainingTasks.length > 1 ? "s" : ""} left`;
}
