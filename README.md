# TaskFlow — Task Management Website

A responsive task manager built with **HTML, CSS and vanilla JavaScript**. It runs directly in your browser and does not need a database, framework, or build process.

## Features

- Add tasks with a title, description, priority and due date
- Edit and delete existing tasks
- Mark tasks as completed or move them back to in progress
- View all tasks, tasks due today, upcoming tasks and completed tasks
- Search tasks by title or description
- Filter by priority and sort by date or priority
- Dashboard statistics for total, completed, in-progress and overdue tasks
- Automatically saves tasks in browser `localStorage`
- Responsive layout for desktop, tablet and mobile screens

## Project structure

```text
task-management-website/
├── index.html
├── README.md
├── css/
│   └── style.css
└── js/
    └── app.js
```

## Setup instructions

### Option 1: Open directly

1. Download and extract `task-management-website.zip`.
2. Open the extracted `task-management-website` folder.
3. Double-click `index.html`.
4. The website opens in your default browser. You can start adding tasks.

### Option 2: Run with VS Code and Live Server

1. Install [Visual Studio Code](https://code.visualstudio.com/) if you do not already have it.
2. Extract the ZIP file.
3. Open VS Code.
4. Select **File → Open Folder** and choose the extracted `task-management-website` folder.
5. Open the Extensions panel and install **Live Server**.
6. Right-click `index.html` and choose **Open with Live Server**.
7. Your browser will open the website. Changes to the files will refresh in the browser.

### Option 3: Run with Python

If Python is installed, open a terminal inside the project folder and run:

```bash
python3 -m http.server 5500
```

Then visit `http://localhost:5500` in your browser.

## Important notes

- Tasks are stored in the browser on the device where you create them. They are not synced between devices or browsers.
- Clearing the browser's site data may delete saved tasks. Export or back up your tasks separately if you need a permanent copy.
- The Google Fonts import is optional; if you are offline, the website uses fallback fonts.
- No npm installation or package setup is required.

## Main files

- `index.html` — page structure and task form
- `css/style.css` — layout, colours, responsive styling and dialog design
- `js/app.js` — task creation, editing, deletion, filtering, sorting and local storage
