class TodoApp {
    constructor() {
        this.tasks = [];
        this.currentFilter = 'all';
        this.taskIdCounter = 1;
        
        this.initializeElements();
        this.attachEventListeners();
        this.updateUI();
    }
    
    initializeElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.totalTasksEl = document.getElementById('totalTasks');
        this.completedTasksEl = document.getElementById('completedTasks');
        this.pendingTasksEl = document.getElementById('pendingTasks');
        this.filterTabs = document.querySelectorAll('.filter-tab');
    }
    
    attachEventListeners() {
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });
        
        this.filterTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });
        
        this.taskInput.addEventListener('focus', () => {
            this.taskInput.parentElement.style.transform = 'translateY(-2px)';
        });
        
        this.taskInput.addEventListener('blur', () => {
            if (!this.taskInput.value.trim()) {
                this.taskInput.parentElement.style.transform = 'translateY(0)';
            }
        });
    }
    
    addTask() {
        const taskText = this.taskInput.value.trim();
        
        if (!taskText) {
            this.shakeInput();
            return;
        }
        
        const newTask = {
            id: this.taskIdCounter++,
            text: taskText,
            completed: false,
            createdAt: new Date()
        };
        
        this.tasks.unshift(newTask);
        this.taskInput.value = '';
        this.updateUI();
        this.animateAddition();
    }
    
    toggleTask(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.updateUI();
        }
    }
    
    deleteTask(taskId) {
        const taskElement = document.querySelector(`[data-id="${taskId}"]`);
        if (taskElement) {
            taskElement.classList.add('removing');
            setTimeout(() => {
                this.tasks = this.tasks.filter(t => t.id !== taskId);
                this.updateUI();
            }, 400);
        }
    }
    
    setFilter(filter) {
        this.currentFilter = filter;
        
        // Update active tab
        this.filterTabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.filter === filter);
        });
        
        this.updateUI();
    }
    
    getFilteredTasks() {
        switch (this.currentFilter) {
            case 'completed':
                return this.tasks.filter(task => task.completed);
            case 'pending':
                return this.tasks.filter(task => !task.completed);
            default:
                return this.tasks;
        }
    }
    
    updateUI() {
        this.updateStats();
        this.renderTasks();
    }
    
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        this.animateCounter(this.totalTasksEl, total);
        this.animateCounter(this.completedTasksEl, completed);
        this.animateCounter(this.pendingTasksEl, pending);
    }
    
    animateCounter(element, targetValue) {
        const currentValue = parseInt(element.textContent) || 0;
        const increment = targetValue > currentValue ? 1 : -1;
        const duration = 300;
        const steps = Math.abs(targetValue - currentValue);
        const stepDuration = steps > 0 ? duration / steps : 0;
        
        if (steps === 0) return;
        
        let current = currentValue;
        const timer = setInterval(() => {
            current += increment;
            element.textContent = current;
            
            if (current === targetValue) {
                clearInterval(timer);
            }
        }, stepDuration);
    }
    
    renderTasks() {
        const filteredTasks = this.getFilteredTasks();
        
        if (filteredTasks.length === 0) {
            this.taskList.classList.add('hidden');
            this.emptyState.classList.remove('hidden');
            this.updateEmptyMessage();
        } else {
            this.taskList.classList.remove('hidden');
            this.emptyState.classList.add('hidden');
        }
        
        this.taskList.innerHTML = filteredTasks.map(task => `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <input 
                    type="checkbox" 
                    class="task-checkbox" 
                    ${task.completed ? 'checked' : ''}
                    onchange="todoApp.toggleTask(${task.id})"
                >
                <span class="task-text">${this.escapeHtml(task.text)}</span>
                <button class="task-delete" onclick="todoApp.deleteTask(${task.id})">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3,6 5,6 21,6"></polyline>
                        <path d="m19,6v14a2,2 0 0,1 -2,2H7a2,2 0 0,1 -2,-2V6m3,0V4a2,2 0 0,1 2,-2h4a2,2 0 0,1 2,2v2"></path>
                        <line x1="10" y1="11" x2="10" y2="17"></line>
                        <line x1="14" y1="11" x2="14" y2="17"></line>
                    </svg>
                </button>
            </li>
        `).join('');
    }
    
    updateEmptyMessage() {
        const messages = {
            all: 'No tasks yet. Add one above!',
            pending: 'No pending tasks. Great job! 🎉',
            completed: 'No completed tasks yet. Get started!'
        };
        
        const icons = {
            all: '📝',
            pending: '🎉',
            completed: '💪'
        };
        
        this.emptyState.querySelector('.empty-icon').textContent = icons[this.currentFilter];
        this.emptyState.querySelector('p').textContent = messages[this.currentFilter];
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    shakeInput() {
        const inputWrapper = this.taskInput.parentElement;
        inputWrapper.style.animation = 'shake 0.5s ease-in-out';
        
        setTimeout(() => {
            inputWrapper.style.animation = '';
        }, 500);
    }
    
    animateAddition() {
        const inputWrapper = this.taskInput.parentElement;
        inputWrapper.style.transform = 'scale(1.02)';
        inputWrapper.style.background = 'rgba(255, 255, 255, 0.25)';
        
        setTimeout(() => {
            inputWrapper.style.transform = '';
            inputWrapper.style.background = '';
        }, 200);
    }
}

const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-5px); }
        75% { transform: translateX(5px); }
    }
`;
document.head.appendChild(shakeStyle);

const todoApp = new TodoApp();

setTimeout(() => {

}, 1000);

document.addEventListener('keydown', (e) => {
 
    if ((e.ctrlKey || e.metaKey) && e.key === '/') {
        e.preventDefault();
        todoApp.taskInput.focus();
    }
    
    if ((e.ctrlKey || e.metaKey) && e.key === 'Delete') {
        e.preventDefault();
        if (confirm('Are you sure you want to delete all completed tasks?')) {
            todoApp.tasks = todoApp.tasks.filter(task => !task.completed);
            todoApp.updateUI();
        }
    }
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === 'Enter') {
        const activeElement = document.activeElement;
        if (activeElement.classList.contains('filter-tab') || 
            activeElement.classList.contains('add-btn') || 
            activeElement.classList.contains('task-delete')) {
            activeElement.style.transform = 'scale(0.95)';
            setTimeout(() => {
                activeElement.style.transform = '';
            }, 150);
        }
    }
});

if (window.CSS && CSS.supports('scroll-behavior', 'smooth')) {
    document.documentElement.style.scrollBehavior = 'smooth';
}