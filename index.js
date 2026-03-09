#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const tasksFilePath = path.join(__dirname, "tasks.json");

function initializeTasksFile() {
  if (!fs.existsSync(tasksFilePath)) {
    fs.writeFileSync(tasksFilePath, JSON.stringify([], null, 2));
  }
}

//This will load tasks from the JSON file, if it doesn't exist, it will create an empty array and save it to the file.
function loadTasks() {
  initializeTasksFile();
  const data = fs.readFileSync(tasksFilePath);
  return JSON.parse(data);
}

//This will save the tasks array into JSON file, also use to overwrite the tasks with updated tasks.
function saveTasks(tasks) {
  fs.writeFileSync(tasksFilePath, JSON.stringify(tasks, null, 2));
}

function generateId(tasks) {
  return tasks.length > 0 ? Math.max(...tasks.map((t) => t.id)) + 1 : 1;
}

//This add task to the task array which then add it to JSON file, it also checks if the description is provided or not.

function addTask(description) {
  if (!description) {
    console.log("Please provide a task description.");
    return;
  }
  const tasks = loadTasks();
  const newTask = {
    id: generateId(tasks),
    description,
    status: "todo",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  tasks.push(newTask);
  saveTasks(tasks);

  console.log(`Task added with ID: ${newTask.id}`);
}

//This will update the task description base on given ID, it also handle possible errors and also update the time of task update

function updateTask(id, newDescription) {
  const tasks = loadTasks();
  const task = tasks.find((t) => t.id === parseInt(id));

  if (!id || !newDescription) {
    console.log("Please provide both task ID and new description.");
    return;
  }

  if (!task) {
    console.log(`Task with ID ${id} not found.`);
    return;
  }

  task.description = newDescription;
  task.updatedAt = new Date().toISOString();
  saveTasks(tasks);

  console.log(`Task with ID ${id} updated.`);
}

//This will delete the task base on given ID
function deleteTask(id) {
  const tasks = loadTasks();
  const selectedTask = tasks.filter((t) => t.id !== parseInt(id));

  if (tasks.length === selectedTask.length) {
    console.error("Error: Task not found.");
    return;
  }

  saveTasks(selectedTask);
  console.log("Task deleted successfully.");
}

// This will mark the tas as in progress or done base on given ID and status
function markTask(id, status) {
  const tasks = loadTasks();
  const task = tasks.find((t) => t.id === parseInt(id));

  if (!task) {
    console.log("Error: Task not found.");
    return;
  }

  task.status = status;
  task.updatedAt = new Date().toISOString();

  saveTasks(tasks);
  console.log(`Task marked as ${status}.`);
}

//This will list all the tasks, also it can filter the task base on status if provided
// List Tasks
function listTasks(filterStatus) {
  const tasks = loadTasks();

  let filtered = tasks;

  if (filterStatus) {
    filtered = tasks.filter((t) => t.status === filterStatus);
  }

  if (filtered.length === 0) {
    console.error("Error: No tasks found.");
    return;
  }

  filtered.forEach((task) => {
    console.log(`
ID: ${task.id}
Description: ${task.description}
Status: ${task.status}
Created: ${task.createdAt}
Updated: ${task.updatedAt}
-------------------------`);
  });
}

const command = process.argv[2];
const arg1 = process.argv[3];
const arg2 = process.argv[4];

switch (command) {
  case "add":
    addTask(arg1);
    break;

  case "update":
    updateTask(arg1, arg2);
    break;

  case "delete":
    deleteTask(arg1);
    break;

  case "mark-in-progress":
    markTask(arg1, "in-progress");
    break;

  case "mark-done":
    markTask(arg1, "done");
    break;

  case "list":
    listTasks(arg1);
    break;

  default:
    console.log(`
Available commands:
add "description"
update <id> "new description"
delete <id>
mark-in-progress <id>
mark-done <id>
list
list done
list todo
list in-progress
        `);
}
