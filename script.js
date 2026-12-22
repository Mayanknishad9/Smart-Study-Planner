// Study Planner Application

// Deadlines are local calendar days; toISOString() and new Date('YYYY-MM-DD') both work in UTC.
function toDateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function parseDate(s) {
    return new Date(`${s}T00:00:00`);
}

class StudyPlanner {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('studyPlannerTasks')) || [];
        this.currentWeek = 0;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.renderTasks();
        this.updateStats();
        this.generateCalendar();
        this.setupReminders();
    }

    setupEventListeners() {
        // Task form submission
        document.getElementById('task-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // Filter changes
        document.getElementById('filter-category').addEventListener('change', () => {
            this.renderTasks();
        });

        document.getElementById('filter-priority').addEventListener('change', () => {
            this.renderTasks();
        });

        // Calendar navigation
        document.getElementById('prev-week').addEventListener('click', () => {
            this.currentWeek--;
            this.generateCalendar();
        });

        document.getElementById('next-week').addEventListener('click', () => {
            this.currentWeek++;
            this.generateCalendar();
        });
    }

    addTask() {
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-description').value;
        const category = document.getElementById('task-category').value;
        const priority = document.getElementById('task-priority').value;
        const deadline = document.getElementById('task-deadline').value;

        const task = {
            id: Date.now(),
            title,
            description,
            category,
            priority,
            deadline,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.generateCalendar();
        this.showNotification('Task added successfully!');

        // Reset form
        document.getElementById('task-form').reset();
    }

    deleteTask(id) {
        this.tasks = this.tasks.filter(task => task.id !== id);
        this.saveTasks();
        this.renderTasks();
        this.updateStats();
        this.generateCalendar();
        this.showNotification('Task deleted!');
    }

    toggleTaskCompletion(id) {
        const task = this.tasks.find(task => task.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
            this.updateStats();
            this.generateCalendar();
            this.showNotification(`Task marked as ${task.completed ? 'completed' : 'incomplete'}!`);
        }
    }

    saveTasks() {
        localStorage.setItem('studyPlannerTasks', JSON.stringify(this.tasks));
    }

    renderTasks() {
        const taskList = document.getElementById('task-list');
        const categoryFilter = document.getElementById('filter-category').value;
        const priorityFilter = document.getElementById('filter-priority').value;

        // Filter tasks
        let filteredTasks = this.tasks;
        if (categoryFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.category === categoryFilter);
        }
        if (priorityFilter !== 'all') {
            filteredTasks = filteredTasks.filter(task => task.priority === priorityFilter);
        }

        // Sort tasks: incomplete first, then by priority, then by deadline
        filteredTasks.sort((a, b) => {
            if (a.completed !== b.completed) return a.completed ? 1 : -1;
            
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            }
            
            return a.deadline.localeCompare(b.deadline);
        });

        taskList.innerHTML = '';

        if (filteredTasks.length === 0) {
            taskList.innerHTML = '<li class="task-item" style="text-align: center; color: var(--gray);">No tasks found. Add a new task to get started!</li>';
            return;
        }

        filteredTasks.forEach(task => {
            const taskItem = document.createElement('li');
            taskItem.className = `task-item ${task.completed ? 'completed' : ''} priority-${task.priority}`;
            
            const daysUntilDeadline = this.getDaysUntilDeadline(task.deadline);
            const deadlineClass = daysUntilDeadline < 0 ? 'overdue' : daysUntilDeadline <= 1 ? 'urgent' : '';
            
            taskItem.innerHTML = `
                <div class="task-info">
                    <h3></h3>
                    <p></p>
                    <div class="task-meta">
                        <span class="category">${this.formatCategory(task.category)}</span>
                        <span class="priority">${task.priority} priority</span>
                        <span class="deadline ${deadlineClass}">Due: ${this.formatDate(task.deadline)}</span>
                    </div>
                </div>
                <div class="task-actions">
                    <button class="btn btn-small ${task.completed ? 'btn-warning' : 'btn-success'}" 
                            onclick="planner.toggleTaskCompletion(${task.id})">
                        ${task.completed ? 'Undo' : 'Complete'}
                    </button>
                    <button class="btn btn-small btn-danger" onclick="planner.deleteTask(${task.id})">
                        Delete
                    </button>
                </div>
            `;
            // textContent, so user text is never parsed as HTML
            taskItem.querySelector('h3').textContent = task.title;
            taskItem.querySelector('p').textContent = task.description;
            
            taskList.appendChild(taskItem);
        });
    }

    updateStats() {
        const totalTasks = this.tasks.length;
        const completedTasks = this.tasks.filter(task => task.completed).length;
        const pendingTasks = totalTasks - completedTasks;

        document.getElementById('total-tasks').textContent = totalTasks;
        document.getElementById('completed-tasks').textContent = completedTasks;
        document.getElementById('pending-tasks').textContent = pendingTasks;

        // Update progress bars
        const progressPercent = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        document.getElementById('progress-percent').textContent = `${progressPercent}%`;
        document.getElementById('progress-fill').style.width = `${progressPercent}%`;

        // Calculate weekly progress
        const weekProgress = this.calculateWeeklyProgress();
        document.getElementById('week-progress').textContent = `${weekProgress}%`;
        document.getElementById('week-progress-fill').style.width = `${weekProgress}%`;
    }

    calculateWeeklyProgress() {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        
        const weeklyTasks = this.tasks.filter(task => 
            new Date(task.createdAt) >= oneWeekAgo
        );
        
        if (weeklyTasks.length === 0) return 0;
        
        const completedWeeklyTasks = weeklyTasks.filter(task => task.completed).length;
        return Math.round((completedWeeklyTasks / weeklyTasks.length) * 100);
    }

    generateCalendar() {
        const calendar = document.getElementById('calendar');
        const currentWeekDisplay = document.getElementById('current-week');
        
        const today = new Date();
        const startDate = new Date(today);
        startDate.setDate(today.getDate() + (this.currentWeek * 7) - today.getDay());
        
        const weekDates = [];
        for (let i = 0; i < 7; i++) {
            const date = new Date(startDate);
            date.setDate(startDate.getDate() + i);
            weekDates.push(date);
        }
        
        // Update week display
        const weekStart = weekDates[0];
        const weekEnd = weekDates[6];
        currentWeekDisplay.textContent = `${this.formatDate(toDateStr(weekStart))} - ${this.formatDate(toDateStr(weekEnd))}`;
        
        calendar.innerHTML = '';
        
        // Add day headers
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        days.forEach(day => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'calendar-day-header';
            dayHeader.textContent = day;
            calendar.appendChild(dayHeader);
        });
        
        // Add calendar days
        weekDates.forEach(date => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            // Check if this is today
            const todayStr = toDateStr(today);
            const dateStr = toDateStr(date);
            if (dateStr === todayStr) {
                dayElement.classList.add('today');
            }
            
            const dateDisplay = document.createElement('div');
            dateDisplay.className = 'calendar-date';
            dateDisplay.textContent = date.getDate();
            dayElement.appendChild(dateDisplay);
            
            // Add tasks for this day
            const dayTasks = this.tasks.filter(task => 
                task.deadline === dateStr && !task.completed
            );
            
            dayTasks.slice(0, 3).forEach(task => { // Limit to 3 tasks per day
                const taskElement = document.createElement('div');
                taskElement.className = 'calendar-event';
                taskElement.textContent = task.title;
                taskElement.title = `${task.title} (${task.priority} priority)`;
                dayElement.appendChild(taskElement);
            });
            
            if (dayTasks.length > 3) {
                const moreElement = document.createElement('div');
                moreElement.className = 'calendar-event';
                moreElement.textContent = `+${dayTasks.length - 3} more`;
                dayElement.appendChild(moreElement);
            }
            
            calendar.appendChild(dayElement);
        });
    }

    setupReminders() {
        // Check for tasks due today or tomorrow
        const today = toDateStr(new Date());
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = toDateStr(tomorrow);
        
        const dueToday = this.tasks.filter(task => 
            task.deadline === today && !task.completed
        );
        
        const dueTomorrow = this.tasks.filter(task => 
            task.deadline === tomorrowStr && !task.completed
        );
        
        if (dueToday.length > 0) {
            setTimeout(() => {
                this.showNotification(`Reminder: You have ${dueToday.length} task(s) due today!`);
            }, 2000);
        } else if (dueTomorrow.length > 0) {
            setTimeout(() => {
                this.showNotification(`Heads up: You have ${dueTomorrow.length} task(s) due tomorrow!`);
            }, 2000);
        }
        
        // Check every hour for upcoming deadlines
        setInterval(() => {
            const now = new Date();
            const currentHour = now.getHours();
            
            // Only show reminders during reasonable hours (9 AM to 9 PM)
            if (currentHour >= 9 && currentHour <= 21) {
                const dueToday = this.tasks.filter(task => 
                    task.deadline === toDateStr(now) && !task.completed
                );
                
                if (dueToday.length > 0 && currentHour % 4 === 0) { // Every 4 hours
                    this.showNotification(`Don't forget: ${dueToday.length} task(s) due today!`);
                }
            }
        }, 60 * 60 * 1000); // Check every hour
    }

    showNotification(message) {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.classList.add('show');
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }

    getDaysUntilDeadline(deadline) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const diffTime = parseDate(deadline) - today;
        return Math.round(diffTime / (1000 * 60 * 60 * 24));
    }

    formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return parseDate(dateString).toLocaleDateString(undefined, options);
    }

    formatCategory(category) {
        return category.charAt(0).toUpperCase() + category.slice(1);
    }
}

// Initialize the application
const planner = new StudyPlanner();
