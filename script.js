class TodoApp {
    constructor() {
        this.todos = this.loadFromStorage();
        this.currentFilter = 'all';
        this.editingId = null;
        this.initializeElements();
        this.setupEventListeners();
        this.render();
    }

    initializeElements() {
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.todoCounter = document.getElementById('todoCounter');
        this.allBtn = document.getElementById('allBtn');
        this.activeBtn = document.getElementById('activeBtn');
        this.completedBtn = document.getElementById('completedBtn');
    }

    setupEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        this.allBtn.addEventListener('click', () => this.setFilter('all'));
        this.activeBtn.addEventListener('click', () => this.setFilter('active'));
        this.completedBtn.addEventListener('click', () => this.setFilter('completed'));
    }

    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.push(todo);
        this.todoInput.value = '';
        this.saveToStorage();
        this.render();
    }

    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveToStorage();
        this.render();
    }

    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
        }
    }

    startEdit(id) {
        this.editingId = id;
        this.render();
    }

    saveEdit(id, newText) {
        const text = newText.trim();
        if (text) {
            const todo = this.todos.find(todo => todo.id === id);
            if (todo) {
                todo.text = text;
                this.saveToStorage();
            }
        }
        this.editingId = null;
        this.render();
    }

    cancelEdit() {
        this.editingId = null;
        this.render();
    }

    setFilter(filter) {
        this.currentFilter = filter;
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        
        switch(filter) {
            case 'all':
                this.allBtn.classList.add('active');
                break;
            case 'active':
                this.activeBtn.classList.add('active');
                break;
            case 'completed':
                this.completedBtn.classList.add('active');
                break;
        }
        
        this.render();
    }

    getFilteredTodos() {
        switch(this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    render() {
        const filteredTodos = this.getFilteredTodos();
        
        this.todoList.innerHTML = '';
        
        filteredTodos.forEach(todo => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            if (this.editingId === todo.id) {
                li.innerHTML = `
                    <input type="text" class="edit-input" value="${this.escapeHtml(todo.text)}" maxlength="100">
                    <button class="save-btn">保存</button>
                    <button class="cancel-btn">キャンセル</button>
                `;
                
                const editInput = li.querySelector('.edit-input');
                const saveBtn = li.querySelector('.save-btn');
                const cancelBtn = li.querySelector('.cancel-btn');
                
                editInput.focus();
                editInput.select();
                
                editInput.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.saveEdit(todo.id, editInput.value);
                    } else if (e.key === 'Escape') {
                        this.cancelEdit();
                    }
                });
                
                saveBtn.addEventListener('click', () => {
                    this.saveEdit(todo.id, editInput.value);
                });
                
                cancelBtn.addEventListener('click', () => {
                    this.cancelEdit();
                });
            } else {
                li.innerHTML = `
                    <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
                    <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                    <div class="todo-actions">
                        <button class="edit-btn">編集</button>
                        <button class="delete-btn">削除</button>
                    </div>
                `;
                
                const checkbox = li.querySelector('.todo-checkbox');
                const editBtn = li.querySelector('.edit-btn');
                const deleteBtn = li.querySelector('.delete-btn');
                
                checkbox.addEventListener('change', () => {
                    this.toggleTodo(todo.id);
                });
                
                editBtn.addEventListener('click', () => {
                    this.startEdit(todo.id);
                });
                
                deleteBtn.addEventListener('click', () => {
                    if (confirm('このタスクを削除しますか？')) {
                        this.deleteTodo(todo.id);
                    }
                });
            }
            
            this.todoList.appendChild(li);
        });
        
        this.updateCounter();
    }

    updateCounter() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const active = total - completed;
        
        let counterText;
        switch(this.currentFilter) {
            case 'active':
                counterText = `${active} 個の未完了タスク`;
                break;
            case 'completed':
                counterText = `${completed} 個の完了済みタスク`;
                break;
            default:
                counterText = `合計 ${total} 個のタスク（未完了: ${active}個）`;
        }
        
        this.todoCounter.textContent = counterText;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    saveToStorage() {
        localStorage.setItem('todoApp_todos', JSON.stringify(this.todos));
    }

    loadFromStorage() {
        const stored = localStorage.getItem('todoApp_todos');
        return stored ? JSON.parse(stored) : [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});