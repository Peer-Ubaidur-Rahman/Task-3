(() => {
  const STORAGE_KEY = "taskflow_todos_v1";

  // =========================================
  // 1. CENTRALIZED APPLICATION STATE
  // =========================================
  const state = {
    todos: loadTodos(),
    filter: "all", // "all" | "active" | "completed"
    editingId: null
  };

  // =========================================
  // 2. DOM ELEMENT REFERENCES
  // =========================================
  const todoForm = document.getElementById("todo-form");
  const todoInput = document.getElementById("todo-input");
  const todoList = document.getElementById("todo-list");
  const filterGroup = document.getElementById("filter-group");
  const taskCounter = document.getElementById("task-counter");
  const emptyState = document.getElementById("empty-state");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");

  // =========================================
  // 3. LOCALSTORAGE PERSISTENCE HELPERS
  // =========================================
  function loadTodos() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error("Failed to parse todos from localStorage:", error);
      return [];
    }
  }

  function saveTodos() {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.todos));
  }

  // =========================================
  // 4. CRUD & STATE MUTATION OPERATIONS
  // =========================================
  function createTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    const newTodo = {
      id: Date.now().toString(),
      text: trimmed,
      completed: false
    };

    state.todos.unshift(newTodo);
    saveTodos();
    render();
  }

  function toggleTodo(id) {
    state.todos = state.todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveTodos();
    render();
  }

  function startEditTodo(id) {
    state.editingId = id;
    render();

    const editField = todoList.querySelector(`input[data-edit-id="${id}"]`);
    if (editField) {
      editField.focus();
      editField.setSelectionRange(editField.value.length, editField.value.length);
    }
  }

  function saveEditTodo(id, updatedText) {
    const trimmed = updatedText.trim();
    if (!trimmed) {
      deleteTodo(id);
      return;
    }

    state.todos = state.todos.map((todo) =>
      todo.id === id ? { ...todo, text: trimmed } : todo
    );
    state.editingId = null;
    saveTodos();
    render();
  }

  function cancelEditTodo() {
    state.editingId = null;
    render();
  }

  function deleteTodo(id) {
    state.todos = state.todos.filter((todo) => todo.id !== id);
    if (state.editingId === id) {
      state.editingId = null;
    }
    saveTodos();
    render();
  }

  function clearCompletedTodos() {
    state.todos = state.todos.filter((todo) => !todo.completed);
    saveTodos();
    render();
  }

  function setFilter(nextFilter) {
    state.filter = nextFilter;
    state.editingId = null;
    render();
  }

  // =========================================
  // 5. FILTERING & DYNAMIC DOM RENDERING (READ)
  // =========================================
  function getFilteredTodos() {
    switch (state.filter) {
      case "active":
        return state.todos.filter((todo) => !todo.completed);
      case "completed":
        return state.todos.filter((todo) => todo.completed);
      default:
        return state.todos;
    }
  }

  function createTodoElement(todo) {
    const li = document.createElement("li");
    li.className = `todo-item${todo.completed ? " completed" : ""}`;
    li.dataset.id = todo.id;

    const mainDiv = document.createElement("div");
    mainDiv.className = "todo-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "todo-checkbox";
    checkbox.checked = todo.completed;
    checkbox.dataset.action = "toggle";
    checkbox.setAttribute("aria-label", `Mark "${todo.text}" as ${todo.completed ? "incomplete" : "complete"}`);

    mainDiv.appendChild(checkbox);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "todo-actions";

    if (state.editingId === todo.id) {
      const editInput = document.createElement("input");
      editInput.type = "text";
      editInput.className = "edit-input";
      editInput.value = todo.text;
      editInput.dataset.editId = todo.id;
      editInput.setAttribute("aria-label", "Edit task text");
      mainDiv.appendChild(editInput);

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "action-btn save";
      saveBtn.textContent = "Save";
      saveBtn.dataset.action = "save";

      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "action-btn";
      cancelBtn.textContent = "Cancel";
      cancelBtn.dataset.action = "cancel";

      actionsDiv.append(saveBtn, cancelBtn);
    } else {
      const span = document.createElement("span");
      span.className = "todo-text";
      span.textContent = todo.text;
      mainDiv.appendChild(span);

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "action-btn";
      editBtn.textContent = "Edit";
      editBtn.dataset.action = "edit";
      editBtn.setAttribute("aria-label", `Edit "${todo.text}"`);

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "action-btn delete";
      deleteBtn.textContent = "Delete";
      deleteBtn.dataset.action = "delete";
      deleteBtn.setAttribute("aria-label", `Delete "${todo.text}"`);

      actionsDiv.append(editBtn, deleteBtn);
    }

    li.append(mainDiv, actionsDiv);
    return li;
  }

  function render() {
    // 1. Update filter button states
    const filterButtons = filterGroup.querySelectorAll(".filter-btn");
    filterButtons.forEach((btn) => {
      const isActive = btn.dataset.filter === state.filter;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    // 2. Render filtered list via DocumentFragment
    const visibleTodos = getFilteredTodos();
    todoList.innerHTML = "";

    if (visibleTodos.length === 0) {
      emptyState.hidden = false;
    } else {
      emptyState.hidden = true;
      const fragment = document.createDocumentFragment();
      visibleTodos.forEach((todo) => {
        fragment.appendChild(createTodoElement(todo));
      });
      todoList.appendChild(fragment);
    }

    // 3. Update active counter & Clear Completed visibility
    const activeCount = state.todos.filter((t) => !t.completed).length;
    const completedCount = state.todos.length - activeCount;

    taskCounter.textContent = `${activeCount} ${activeCount === 1 ? "task" : "tasks"} left`;
    clearCompletedBtn.style.visibility = completedCount > 0 ? "visible" : "hidden";
  }

  // =========================================
  // 6. EVENT LISTENERS (DELEGATED)
  // =========================================
  todoForm.addEventListener("submit", (e) => {
    e.preventDefault();
    createTodo(todoInput.value);
    todoInput.value = "";
    todoInput.focus();
  });

  // Delegated click handler for Toggle, Edit, Save, Cancel, Delete
  todoList.addEventListener("click", (e) => {
    const actionTarget = e.target.closest("[data-action]");
    if (!actionTarget) return;

    const item = actionTarget.closest(".todo-item");
    if (!item) return;

    const id = item.dataset.id;
    const action = actionTarget.dataset.action;

    if (action === "toggle") {
      toggleTodo(id);
    } else if (action === "edit") {
      startEditTodo(id);
    } else if (action === "save") {
      const editField = item.querySelector(".edit-input");
      if (editField) saveEditTodo(id, editField.value);
    } else if (action === "cancel") {
      cancelEditTodo();
    } else if (action === "delete") {
      deleteTodo(id);
    }
  });

  // Delegated keyboard support (Enter to save, Escape to cancel while editing)
  todoList.addEventListener("keydown", (e) => {
    if (!e.target.classList.contains("edit-input")) return;

    const item = e.target.closest(".todo-item");
    if (!item) return;

    if (e.key === "Enter") {
      e.preventDefault();
      saveEditTodo(item.dataset.id, e.target.value);
    } else if (e.key === "Escape") {
      cancelEditTodo();
    }
  });

  // Delegated filter switching
  filterGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    setFilter(btn.dataset.filter);
  });

  clearCompletedBtn.addEventListener("click", clearCompletedTodos);

  // Initial render on page load
  render();
})();
