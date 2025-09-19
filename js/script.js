    let todos = [];

    const todoForm = document.getElementById("todoForm");
    const todoInput = document.getElementById("todoInput");
    const dateInput = document.getElementById("dateInput");
    const todoList = document.getElementById("todoList");
    const filter = document.getElementById("filter");

    // Update stats
    function updateStats() {
      const total = todos.length;
      const completed = todos.filter(t => t.completed).length;
      const pending = total - completed;

      document.getElementById("totalTasks").textContent = total;
      document.getElementById("completedTasks").textContent = completed;
      document.getElementById("pendingTasks").textContent = pending;
    }

    // Format date
    function formatDate(dateString) {
      const date = new Date(dateString);
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      if (date.toDateString() === today.toDateString()) {
        return "📅 Today";
      } else if (date.toDateString() === tomorrow.toDateString()) {
        return "📅 Tomorrow";
      } else {
        return "📅 " + date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        });
      }
    }

    // Check if task is overdue
    function isOverdue(dateString, completed) {
      if (completed) return false;
      const taskDate = new Date(dateString);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return taskDate < today;
    }

    // Render function
    function renderTodos(filterStatus = "all") {
      todoList.innerHTML = "";
      let filteredTodos = todos;

      if (filterStatus === "completed") {
        filteredTodos = todos.filter(t => t.completed);
      } else if (filterStatus === "uncompleted") {
        filteredTodos = todos.filter(t => !t.completed);
      }

      if (filteredTodos.length === 0) {
        todoList.innerHTML = `
          <div class="empty-state">
            <div class="empty-state-icon">📝</div>
            <h3>No tasks found</h3>
            <p>Add a new task to get started!</p>
          </div>
        `;
        updateStats();
        return;
      }

      filteredTodos.forEach((todo) => {
        const originalIndex = todos.indexOf(todo);
        const li = document.createElement("li");
        li.className = `fade-in ${todo.completed ? 'completed' : ''}`;
        
        if (isOverdue(todo.date, todo.completed)) {
          li.classList.add('priority-high');
        }

        li.innerHTML = `
          <div class="info">
            <p>${todo.text}</p>
            <div class="date">
              ${formatDate(todo.date)}
              ${isOverdue(todo.date, todo.completed) ? ' ⚠️ Overdue' : ''}
            </div>
          </div>
          <div class="actions">
            <button onclick="toggleComplete(${originalIndex})" class="${todo.completed ? 'undo-btn' : 'done-btn'}">
              ${todo.completed ? '↩️ Undo' : '✅ Done'}
            </button>
            <button onclick="deleteTodo(${originalIndex})" class="delete-btn">🗑️ Delete</button>
          </div>
        `;
        todoList.appendChild(li);
      });

      updateStats();
    }

    // Add todo
    todoForm.addEventListener("submit", function(e) {
      e.preventDefault();
      const text = todoInput.value.trim();
      const date = dateInput.value;

      if (text && date) {
        todos.push({ 
          text, 
          date, 
          completed: false,
          createdAt: new Date().toISOString()
        });
        todoInput.value = "";
        dateInput.value = "";
        renderTodos(filter.value);
        
        // Show success feedback
        todoInput.style.borderColor = '#2ecc71';
        setTimeout(() => {
          todoInput.style.borderColor = '#e0e6ed';
        }, 1000);
      }
    });

    // Toggle complete
    function toggleComplete(index) {
      todos[index].completed = !todos[index].completed;
      renderTodos(filter.value);
    }

    // Delete with confirmation
    function deleteTodo(index) {
      if (confirm('Are you sure you want to delete this task?')) {
        todos.splice(index, 1);
        renderTodos(filter.value);
      }
    }

    // Filter
    filter.addEventListener("change", () => {
      renderTodos(filter.value);
    });

    // Set default date to today
    dateInput.valueAsDate = new Date();

    // Initial render
    renderTodos();