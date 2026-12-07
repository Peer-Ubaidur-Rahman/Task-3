# TaskFlow — JavaScript Logic & State Management

A client-side To-Do List application built with vanilla JavaScript, semantic HTML5, and responsive CSS3. Demonstrates centralized state management, full CRUD operations, delegated DOM event handling, and automatic persistence via `window.localStorage`.

## Key Features

- **Full CRUD Operations:**
  - **Create:** Add new tasks with input validation and automatic focus reset.
  - **Read:** Dynamic DOM rendering using `document.createElement` and `DocumentFragment` (preventing XSS from raw `innerHTML` injection).
  - **Update:** Toggle task completion status or edit task descriptions inline (`Enter` to save, `Escape` to cancel).
  - **Delete:** Remove individual tasks or clear all completed items in one click.
- **Automatic Persistence:** Synchronizes application state to `window.localStorage` on every mutation so tasks survive browser reloads.
- **Advanced Filtering:** Instant view switching across **All**, **Active**, and **Completed** tasks with live remaining-task counters.
- **Event Delegation:** Uses single parent listeners on `#todo-list` and `#filter-group` via `data-action` and `data-filter` attributes for clean, memory-efficient event handling.

## Project Structure

```text
todo-app/
├── index.html   # Semantic HTML structure & accessible controls
├── style.css    # Responsive layout with automatic light/dark mode
├── app.js       # State store, CRUD logic, localStorage sync & delegated events
└── README.md    # Documentation
```

## How to Run

1. Place `index.html`, `style.css`, and `app.js` in the same folder.
2. Open `index.html` in any modern web browser (or run via VS Code Live Server).
3. Add, edit, complete, or filter tasks and reload the browser to verify `localStorage` persistence.
