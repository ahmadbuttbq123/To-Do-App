document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const dateDisplay = document.getElementById('date-display');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Set Date
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);

    // Initial render
    renderTodos();

    // Event Listeners
    form.addEventListener('submit', addTask);
    todoList.addEventListener('click', handleTodoAction);
    filterBtns.forEach(btn => btn.addEventListener('click', handleFilter));
    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Functions
    function addTask(e) {
        e.preventDefault();
        
        const taskText = input.value.trim();
        if (!taskText) return;

        const newTodo = {
            id: Date.now().toString(),
            text: taskText,
            completed: false
        };

        todos.push(newTodo);
        saveTodos();
        
        // If current filter is completed, switch to all so user can see new task
        if (currentFilter === 'completed') {
            document.querySelector('[data-filter="all"]').click();
        } else {
            renderTodos();
        }

        input.value = '';
    }

    function handleTodoAction(e) {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = item.dataset.id;

        // Handle delete
        if (e.target.closest('.delete-btn')) {
            item.classList.add('fadeOut');
            setTimeout(() => {
                todos = todos.filter(todo => todo.id !== id);
                saveTodos();
                renderTodos();
            }, 300); // Wait for animation
            return;
        }

        // Handle toggle
        if (e.target.type === 'checkbox') {
            const todo = todos.find(t => t.id === id);
            if (todo) {
                todo.completed = !todo.completed;
                saveTodos();
                
                // If we are on active or completed filter, re-render to remove from current view
                if (currentFilter !== 'all') {
                    item.classList.add('fadeOut');
                    setTimeout(() => renderTodos(), 300);
                } else {
                    item.classList.toggle('completed', todo.completed);
                    updateItemsLeft();
                }
            }
        }
    }

    function handleFilter(e) {
        filterBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.dataset.filter;
        renderTodos();
    }

    function clearCompleted() {
        const completedItems = todoList.querySelectorAll('.todo-item.completed');
        
        completedItems.forEach(item => {
            item.classList.add('fadeOut');
        });

        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveTodos();
            renderTodos();
        }, 300);
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateItemsLeft();
    }

    function updateItemsLeft() {
        const activeTodos = todos.filter(todo => !todo.completed).length;
        itemsLeft.textContent = `${activeTodos} item${activeTodos !== 1 ? 's' : ''} left`;
    }

    function renderTodos() {
        todoList.innerHTML = '';

        let filteredTodos = todos;
        if (currentFilter === 'active') {
            filteredTodos = todos.filter(todo => !todo.completed);
        } else if (currentFilter === 'completed') {
            filteredTodos = todos.filter(todo => todo.completed);
        }

        if (filteredTodos.length === 0) {
            todoList.innerHTML = `
                <li style="text-align: center; color: var(--text-secondary); padding: 2rem 0; font-size: 0.9rem;">
                    ${getEmptyMessage()}
                </li>
            `;
            updateItemsLeft();
            return;
        }

        const fragment = document.createDocumentFragment();

        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            li.dataset.id = todo.id;

            li.innerHTML = `
                <div class="checkbox-wrapper">
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} aria-label="Toggle task">
                    <div class="checkmark">
                        <i class="ph-bold ph-check"></i>
                    </div>
                </div>
                <span class="todo-text">${escapeHTML(todo.text)}</span>
                <button class="delete-btn" aria-label="Delete task">
                    <i class="ph-bold ph-trash"></i>
                </button>
            `;

            fragment.appendChild(li);
        });

        todoList.appendChild(fragment);
        updateItemsLeft();
    }

    function getEmptyMessage() {
        if (currentFilter === 'active') return 'No active tasks. You are all caught up!';
        if (currentFilter === 'completed') return 'No completed tasks yet.';
        return 'Your task list is empty. Add a task above!';
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
});
