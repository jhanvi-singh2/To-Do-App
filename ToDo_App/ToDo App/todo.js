const STORAGE_KEY = 'todoList';
let todoList = [];
let filterPriority = 'all';

// Initialize the app
loadFromStorage();
displayItems();

// ==================== STORAGE FUNCTIONS ====================

// Load tasks from local storage
function loadFromStorage() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      todoList = JSON.parse(stored);
    } catch (error) {
      console.error('Error loading from storage:', error);
      showToast('Error loading tasks. Starting fresh.', 'error');
      todoList = [];
    }
  } else {
    // Initialize with sample data on first load
    todoList = [
      {
        item: 'buy milk',
        duedate: '2026-02-05',
        priority: 'medium',
        completed: false,
        editing: false
      },
      {
        item: 'go to college',
        duedate: '2026-02-03',
        priority: 'high',
        completed: false,
        editing: false
      }
    ];
    saveToStorage();
  }
}

// Save tasks to local storage
function saveToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todoList));
  } catch (error) {
    console.error('Error saving to storage:', error);
    showToast('Error saving tasks.', 'error');
  }
}

// ==================== NOTIFICATION FUNCTIONS ====================

// Show toast notification
function showToast(message, type = 'info') {
  const container = document.querySelector('#toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  // Auto remove after 4 seconds
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease forwards';
    setTimeout(() => toast.remove(), 300);
  }, 3700);
}

// ==================== INPUT HANDLING ====================

// Handle Enter key press to add task
function handleKeyPress(event) {
  if (event.key === 'Enter') {
    addTodo();
  }
}

// Validate inputs
function validateInput(todoItem, todoDate) {
  if (!todoItem) {
    showToast('Please enter a task!', 'warning');
    return false;
  }

  if (todoItem.length > 100) {
    showToast('Task is too long (max 100 characters)', 'warning');
    return false;
  }

  if (!todoDate) {
    showToast('Please select a due date!', 'warning');
    return false;
  }

  // Check if date is in the past
  const selectedDate = new Date(todoDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (selectedDate < today) {
    showToast('Please select a date that is not in the past', 'warning');
    return false;
  }

  return true;
}

// ==================== TASK OPERATIONS ====================

// Add a new todo
function addTodo() {
  let inputElement = document.querySelector('#todo-input');
  let dateElement = document.querySelector('#todo-Date');
  let priorityElement = document.querySelector('#todo-priority');
  let todoItem = inputElement.value.trim();
  let todoDate = dateElement.value;
  let todoPriority = priorityElement.value;

  // Validation
  if (!validateInput(todoItem, todoDate)) {
    return;
  }

  // Add to list
  todoList.push({
    item: todoItem,
    duedate: todoDate,
    priority: todoPriority,
    completed: false,
    editing: false
  });

  saveToStorage();

  // Clear inputs
  inputElement.value = '';
  dateElement.value = '';
  priorityElement.value = 'medium';
  inputElement.focus();

  showToast('Task added successfully!', 'success');
  displayItems();
}

// Toggle task completion status
function toggleComplete(index) {
  const realIndex = getFilteredIndex(index);
  if (realIndex !== -1) {
    todoList[realIndex].completed = !todoList[realIndex].completed;
    saveToStorage();
    const status = todoList[realIndex].completed ? 'completed' : 'incomplete';
    showToast(`Task marked as ${status}`, 'info');
    displayItems();
  }
}

// Start editing a task
function startEdit(index) {
  const realIndex = getFilteredIndex(index);
  if (realIndex !== -1) {
    todoList[realIndex].editing = true;
    displayItems();
  }
}

// Save edited task
function saveEdit(index) {
  const realIndex = getFilteredIndex(index);
  if (realIndex === -1) return;

  let newText = document.querySelector(`#edit-input-${index}`).value.trim();
  let newDate = document.querySelector(`#edit-date-${index}`).value;
  let newPriority = document.querySelector(`#edit-priority-${index}`).value;

  if (!validateInput(newText, newDate)) {
    return;
  }

  todoList[realIndex].item = newText;
  todoList[realIndex].duedate = newDate;
  todoList[realIndex].priority = newPriority;
  todoList[realIndex].editing = false;
  saveToStorage();
  showToast('Task updated successfully!', 'success');
  displayItems();
}

// Cancel editing
function cancelEdit(index) {
  const realIndex = getFilteredIndex(index);
  if (realIndex !== -1) {
    todoList[realIndex].editing = false;
    displayItems();
  }
}

// Delete a task
function deleteTodo(index) {
  const realIndex = getFilteredIndex(index);
  if (realIndex === -1) return;

  if (confirm('Are you sure you want to delete this task?')) {
    todoList.splice(realIndex, 1);
    saveToStorage();
    showToast('Task deleted successfully!', 'success');
    displayItems();
  }
}

// Clear all completed tasks
function clearAllTasks() {
  const completedCount = todoList.filter(t => t.completed).length;

  if (completedCount === 0) {
    showToast('No completed tasks to clear', 'info');
    return;
  }

  if (confirm(`Delete ${completedCount} completed task(s)?`)) {
    todoList = todoList.filter(t => !t.completed);
    saveToStorage();
    showToast(`${completedCount} task(s) deleted!`, 'success');
    displayItems();
  }
}

// ==================== FILTERING ====================

// Filter tasks by priority
function filterTasks() {
  const filterElement = document.querySelector('#filter-priority');
  filterPriority = filterElement.value;
  displayItems();
}

// Get filtered todo list
function getFilteredList() {
  if (filterPriority === 'all') {
    return todoList;
  }
  return todoList.filter(task => task.priority === filterPriority);
}

// Get real index from filtered index
function getFilteredIndex(filteredIndex) {
  const filtered = getFilteredList();
  if (filteredIndex < 0 || filteredIndex >= filtered.length) {
    return -1;
  }
  return todoList.indexOf(filtered[filteredIndex]);
}

// ==================== DISPLAY FUNCTIONS ====================

// Format date for display
function formatDate(dateString) {
  if (!dateString) return 'No date';
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

// Get priority badge HTML
function getPriorityBadge(priority) {
  return `<span class="priority-badge ${priority}">${priority}</span>`;
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

// Display all items
function displayItems() {
  let containerElement = document.querySelector('.todo-container');
  let emptyState = document.querySelector('#empty-state');
  const filteredList = getFilteredList();

  if (filteredList.length === 0) {
    containerElement.innerHTML = '';
    emptyState.classList.add('show');
    updateStats();
    return;
  }

  emptyState.classList.remove('show');
  let newHtml = '';

  for (let i = 0; i < filteredList.length; i++) {
    const task = filteredList[i];
    const { item, duedate, priority, completed, editing } = task;

    if (editing) {
      newHtml += `
        <div class="todo-item priority-${priority}">
          <div class="edit-form">
            <div class="edit-form-row">
              <input 
                id="edit-input-${i}" 
                type="text" 
                value="${escapeHtml(item)}"
                onkeypress="if(event.key==='Enter') saveEdit(${i})"
                maxlength="100"
              >
              <select id="edit-priority-${i}" class="priority-select">
                <option value="low" ${priority === 'low' ? 'selected' : ''}>Low</option>
                <option value="medium" ${priority === 'medium' ? 'selected' : ''}>Medium</option>
                <option value="high" ${priority === 'high' ? 'selected' : ''}>High</option>
              </select>
            </div>
            <div class="edit-form-row">
              <input 
                id="edit-date-${i}" 
                type="date" 
                value="${duedate}"
              >
            </div>
            <div class="edit-form-buttons">
              <button class="btn-save" onclick="saveEdit(${i})">Save</button>
              <button class="btn-cancel" onclick="cancelEdit(${i})">Cancel</button>
            </div>
          </div>
        </div>
      `;
    } else {
      newHtml += `
        <div class="todo-item priority-${priority} ${completed ? 'completed' : ''}">
          <input 
            type="checkbox" 
            class="todo-checkbox" 
            ${completed ? 'checked' : ''}
            onchange="toggleComplete(${i})"
          >
          <div class="todo-content">
            <div class="todo-header">
              <span class="todo-text">${escapeHtml(item)}</span>
              ${getPriorityBadge(priority)}
            </div>
            <span class="todo-date">📅 ${formatDate(duedate)}</span>
          </div>
          <div class="todo-actions">
            <button class="btn-edit" onclick="startEdit(${i})">Edit</button>
            <button class="btn-delete" onclick="deleteTodo(${i})">Delete</button>
          </div>
        </div>
      `;
    }
  }

  containerElement.innerHTML = newHtml;
  updateStats();
}

// ==================== STATISTICS ====================

// Update task statistics
function updateStats() {
  let totalCount = todoList.length;
  let completedCount = todoList.filter(task => task.completed).length;

  document.querySelector('#total-count').textContent = totalCount;
  document.querySelector('#completed-count').textContent = completedCount;
}