// To-Do List Application Logic
document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');
  const itemsLeftCount = document.getElementById('items-left-count');
  const taskBadge = document.getElementById('task-badge');
  const filterButtons = document.querySelectorAll('.filter-btn');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const currentDateEl = document.getElementById('current-date');

  // State
  const STORAGE_KEY = 'minimalist_todo_tasks';
  let tasks = loadTasks();
  let currentFilter = 'all';

  // Display today's date formatted nicely
  function displayCurrentDate() {
    if (!currentDateEl) return;
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    const today = new Date().toLocaleDateString(undefined, options);
    currentDateEl.textContent = today;
  }

  // Load tasks from localStorage
  function loadTasks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.error('Failed to load tasks from localStorage', e);
      return [];
    }
  }

  // Save tasks to localStorage
  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks to localStorage', e);
    }
  }

  // Generate unique task ID
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  // Add new task
  function addTask(text) {
    const trimmedText = text.trim();
    if (!trimmedText) return;

    const newTask = {
      id: generateId(),
      text: trimmedText,
      completed: false,
      createdAt: new Date().toISOString()
    };

    tasks.unshift(newTask);
    saveTasks();
    renderTasks();

    todoInput.value = '';
    todoInput.focus();
  }

  // Toggle task completion
  function toggleTask(id) {
    tasks = tasks.map(task => {
      if (task.id === id) {
        return { ...task, completed: !task.completed };
      }
      return task;
    });

    saveTasks();
    renderTasks();
  }

  // Delete task with smooth animation
  function deleteTask(id) {
    const taskElement = document.querySelector(`[data-id="${id}"]`);
    if (taskElement) {
      taskElement.classList.add('removing');
      taskElement.addEventListener('animationend', () => {
        tasks = tasks.filter(task => task.id !== id);
        saveTasks();
        renderTasks();
      }, { once: true });
    } else {
      tasks = tasks.filter(task => task.id !== id);
      saveTasks();
      renderTasks();
    }
  }

  // Clear all completed tasks
  function clearCompleted() {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
  }

  // Filter tasks
  function getFilteredTasks() {
    switch (currentFilter) {
      case 'active':
        return tasks.filter(task => !task.completed);
      case 'completed':
        return tasks.filter(task => task.completed);
      case 'all':
      default:
        return tasks;
    }
  }

  // Update counters and badges
  function updateStats() {
    const activeTasks = tasks.filter(task => !task.completed).length;
    const completedTasks = tasks.length - activeTasks;

    // Items left counter
    itemsLeftCount.textContent = `${activeTasks} ${activeTasks === 1 ? 'item' : 'items'} left`;

    // Total tasks badge
    taskBadge.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;

    // Clear completed button visibility
    if (completedTasks > 0) {
      clearCompletedBtn.style.display = 'inline-block';
    } else {
      clearCompletedBtn.style.display = 'none';
    }
  }

  // Create single task DOM item
  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = `todo-item ${task.completed ? 'completed' : ''}`;
    li.setAttribute('data-id', task.id);

    // Left content wrapper (Checkbox + Text)
    const contentDiv = document.createElement('div');
    contentDiv.className = 'task-content';

    // Custom checkbox button
    const checkboxBtn = document.createElement('button');
    checkboxBtn.type = 'button';
    checkboxBtn.className = `custom-checkbox ${task.completed ? 'checked' : ''}`;
    checkboxBtn.setAttribute('aria-label', task.completed ? 'Mark task as incomplete' : 'Mark task as completed');
    
    // SVG check icon
    checkboxBtn.innerHTML = `
      <svg class="check-icon" viewBox="0 0 24 24">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
    `;

    // Task text
    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;

    // Toggle on clicking checkbox or text
    checkboxBtn.addEventListener('click', () => toggleTask(task.id));
    textSpan.addEventListener('click', () => toggleTask(task.id));

    contentDiv.appendChild(checkboxBtn);
    contentDiv.appendChild(textSpan);

    // Actions wrapper (Delete Button)
    const actionsDiv = document.createElement('div');
    actionsDiv.className = 'task-actions';

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'btn-delete';
    deleteBtn.setAttribute('aria-label', `Delete task "${task.text}"`);
    deleteBtn.innerHTML = `
      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
      </svg>
    `;

    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(contentDiv);
    li.appendChild(actionsDiv);

    return li;
  }

  // Render tasks list
  function renderTasks() {
    const filtered = getFilteredTasks();
    todoList.innerHTML = '';

    if (filtered.length === 0) {
      emptyState.style.display = 'flex';
      
      const emptyTitle = emptyState.querySelector('.empty-title');
      const emptyDesc = emptyState.querySelector('.empty-description');
      
      if (tasks.length === 0) {
        emptyTitle.textContent = "All caught up!";
        emptyDesc.textContent = "Add a task above to start organizing your day.";
      } else if (currentFilter === 'active') {
        emptyTitle.textContent = "No active tasks";
        emptyDesc.textContent = "Great job! All your tasks are completed.";
      } else if (currentFilter === 'completed') {
        emptyTitle.textContent = "No completed tasks yet";
        emptyDesc.textContent = "Check off tasks as you finish them.";
      }
    } else {
      emptyState.style.display = 'none';
      filtered.forEach(task => {
        const itemEl = createTaskElement(task);
        todoList.appendChild(itemEl);
      });
    }

    updateStats();
  }

  // Event Listeners
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addTask(todoInput.value);
  });

  filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      filterButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      currentFilter = btn.getAttribute('data-filter');
      renderTasks();
    });
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  // Initialize
  displayCurrentDate();
  renderTasks();
});
