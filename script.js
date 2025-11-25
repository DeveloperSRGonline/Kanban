// DOM Elements
const columns = {
    todo: document.querySelector("#todo"),
    "in-progress": document.querySelector("#in-progress"),
    done: document.querySelector("#done"),
};

const modal = document.querySelector(".modal");
const addTaskForm = document.querySelector("#addTaskForm");
const taskTitleInput = document.querySelector("#taskTitle");
const taskDescriptionInput = document.querySelector("#taskDescription");
const modalTitle = document.querySelector(".modal-header h2");
const modalSubmitBtn = document.querySelector(".btn-submit");
const toggleModalBtn = document.querySelector(".toggle-modal"); // Assuming this might exist or be added
const modalCloseBtn = document.querySelector(".modal-close");

// State
let draggedTask = null;
let taskToUpdate = null; // Reference to the task element being updated

// Initialize
function init() {
    loadTasks();
    setupEventListeners();
    updateCounts();
}

// Load tasks from LocalStorage
function loadTasks() {
    const data = JSON.parse(localStorage.getItem("tasksData")) || {};

    // Clear existing tasks to avoid duplicates if re-initializing
    Object.values(columns).forEach(col => {
        const tasksContainer = col.querySelector(".tasks");
        if (tasksContainer) tasksContainer.innerHTML = "";
    });

    for (const [columnId, tasks] of Object.entries(data)) {
        if (columns[columnId]) {
            tasks.forEach(taskData => {
                createAndAppendTask(columnId, taskData.title, taskData.description);
            });
        }
    }
}

// Save tasks to LocalStorage
function saveTasks() {
    const data = {};
    for (const [columnId, col] of Object.entries(columns)) {
        const tasksContainer = col.querySelector(".tasks");
        const tasks = [];
        if (tasksContainer) {
            tasksContainer.querySelectorAll(".task").forEach(taskEl => {
                tasks.push({
                    title: taskEl.querySelector("h2").innerText,
                    description: taskEl.querySelector("p").innerText
                });
            });
        }
        data[columnId] = tasks;
    }
    localStorage.setItem("tasksData", JSON.stringify(data));
    updateCounts();
}

// Create Task Element
function createTaskElement(title, description) {
    const div = document.createElement("div");
    div.classList.add("task");
    div.draggable = true;
    div.innerHTML = `
        <h2>${title}</h2>
        <p>${description}</p>
        <div class="actions">
            <button class="update" type="button"><small>Update</small></button>
            <button class="delete" type="button"><small>Delete</small></button>
        </div>
    `;

    // Drag Events
    div.addEventListener("dragstart", () => {
        draggedTask = div;
        div.classList.add("dragging");
    });

    div.addEventListener("dragend", () => {
        draggedTask = null;
        div.classList.remove("dragging");
        saveTasks(); // Save state after drag ends
    });

    // Button Events (Delegation could be used, but direct attachment is fine for this scale)
    const updateBtn = div.querySelector(".update");
    const deleteBtn = div.querySelector(".delete");

    updateBtn.addEventListener("click", () => openUpdateModal(div));
    deleteBtn.addEventListener("click", () => deleteTask(div));

    return div;
}

// Append Task to Column
function createAndAppendTask(columnId, title, description) {
    const column = columns[columnId];
    if (!column) return;

    const tasksContainer = column.querySelector(".tasks");
    if (tasksContainer) {
        const taskEl = createTaskElement(title, description);
        tasksContainer.appendChild(taskEl);
    }
}

// Update Counts
function updateCounts() {
    for (const [columnId, col] of Object.entries(columns)) {
        const countSpan = col.querySelector(".right");
        const tasksContainer = col.querySelector(".tasks");
        if (countSpan && tasksContainer) {
            const count = tasksContainer.children.length;
            countSpan.innerText = count;
        }
    }
}

// Modal Logic
function openAddModal() {
    taskToUpdate = null;
    modalTitle.innerText = "Add New Task";
    modalSubmitBtn.innerText = "Add Task";
    addTaskForm.reset();
    modal.classList.add("active");
}

function openUpdateModal(taskEl) {
    taskToUpdate = taskEl;
    modalTitle.innerText = "Update Task";
    modalSubmitBtn.innerText = "Update Task";

    const title = taskEl.querySelector("h2").innerText;
    const description = taskEl.querySelector("p").innerText;

    taskTitleInput.value = title;
    taskDescriptionInput.value = description;

    modal.classList.add("active");
}

function closeModal() {
    modal.classList.remove("active");
    taskToUpdate = null;
    addTaskForm.reset();
}

function deleteTask(taskEl) {
    if (confirm("Are you sure you want to delete this task?")) {
        taskEl.remove();
        saveTasks();
    }
}

// Event Listeners
function setupEventListeners() {
    // Column Drag Events
    Object.values(columns).forEach(column => {
        column.addEventListener("dragover", (e) => {
            e.preventDefault(); // Allow drop
            column.classList.add("hover-over");
        });

        column.addEventListener("dragleave", () => {
            column.classList.remove("hover-over");
        });

        column.addEventListener("drop", (e) => {
            e.preventDefault();
            column.classList.remove("hover-over");

            const tasksContainer = column.querySelector(".tasks");
            if (draggedTask && tasksContainer) {
                tasksContainer.appendChild(draggedTask);
                saveTasks();
            }
        });
    });

    // Modal Events
    if (toggleModalBtn) toggleModalBtn.addEventListener("click", openAddModal); // If exists
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);

    // Also handle clicking outside modal content to close
    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    // Form Submit
    addTaskForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const title = taskTitleInput.value;
        const description = taskDescriptionInput.value;

        if (taskToUpdate) {
            // Update existing task
            taskToUpdate.querySelector("h2").innerText = title;
            taskToUpdate.querySelector("p").innerText = description;
            taskToUpdate = null;
        } else {
            // Add new task
            createAndAppendTask("todo", title, description);
        }

        saveTasks();
        closeModal();
    });

    // Add Task Button (The one in the UI, usually class .btn-submit or similar trigger)
    // Checking if there's a specific button to open modal in HTML, usually it's not .btn-submit (that's in form)
    // Looking at HTML, there isn't a global "Add Task" button visible in the snippet provided earlier, 
    // but usually there is one. I'll assume the user might have one or I should hook into the one in the nav if it exists.
    // The previous script had `addNewTask` selector on `.btn-submit` which was wrong if it was the form submit button.
    // Wait, the previous script had `const addNewTask = document.querySelector('.btn-submit')` but that was likely selecting the form button?
    // No, usually there's a button to OPEN the modal.
    // Let's check the HTML again.
    // Ah, I see `nav button` in CSS but no ID.
    // I will add a listener to `nav button` to open the modal.
    const navAddBtn = document.querySelector("nav button");
    if (navAddBtn) {
        navAddBtn.addEventListener("click", openAddModal);
    }
}

// Start
init();