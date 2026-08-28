const input = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const themeToggle = document.getElementById('themeToggle');

const plannedList = document.getElementById('plannedList');
const progressList = document.getElementById('progressList');
const doneList = document.getElementById('doneList');

const plannedCount = document.getElementById('plannedCount');
const progressCount = document.getElementById('progressCount');
const doneCount = document.getElementById('doneCount');

const clearAllBtn = document.getElementById('clearAll');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let editingId = null;

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    if (themeToggle) themeToggle.checked = true;
}

if (themeToggle) {
    themeToggle.addEventListener('change', function() {
        document.body.classList.toggle('dark-theme');
        localStorage.setItem('theme', 
            document.body.classList.contains('dark-theme') ? 'dark' : 'light'
        );
    });
}

function addTask() {
    const text = input.value.trim();
    if (text === '') return;

    tasks.push({
        id: Date.now(),
        text: text,
        status: 'planned'
    });

    input.value = '';
    save();
}

function deleteTask(id) {
    if (!confirm('Удалить задачу?')) return;
    tasks = tasks.filter(task => task.id !== id);
    save();
}

function getListByStatus(status) {
    if (status === 'planned') return plannedList;
    if (status === 'in-progress') return progressList;
    return doneList;
}

function getCountElement(status) {
    if (status === 'planned') return plannedCount;
    if (status === 'in-progress') return progressCount;
    return doneCount;
}

function startEdit(id) {
    if (editingId !== null) {
        finishEdit();
    }

    editingId = id;

    let task = tasks.find(t => t.id === id);
    if (!task) return;

    const li = document.querySelector(`li[data-id="${id}"]`);
    if (!li) return;

    const span = li.querySelector('.task-text');
    if (!span) return;

    const originalText = span.textContent;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = task.text;

    const leftDiv = li.querySelector('.task-left');
    leftDiv.replaceChild(input, span);

    input.focus();
    input.select();

    input.onblur = function() {
        finishEdit();
    };

    input.onkeydown = function(e) {
        if (e.key === 'Enter') {
            const newText = input.value.trim();
            if (newText !== '') {
                const taskToUpdate = tasks.find(t => t.id === id);
                if (taskToUpdate) {
                    taskToUpdate.text = newText;
                }
            }
            editingId = null;
            save();
        }
        if (e.key === 'Escape') {
            const taskToUpdate = tasks.find(t => t.id === id);
            if (taskToUpdate) {
                taskToUpdate.text = originalText;
            }
            editingId = null;
            save();
        }
    };
}

function finishEdit() {
    if (editingId === null) return;

    const id = editingId;
    const li = document.querySelector(`li[data-id="${id}"]`);
    if (!li) {
        editingId = null;
        return;
    }

    const input = li.querySelector('.edit-input');
    if (!input) {
        editingId = null;
        return;
    }

    const newText = input.value.trim();

    if (newText !== '') {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.text = newText;
        }
    }

    editingId = null;
    save();
}

function renderTasks() {
    plannedList.innerHTML = '';
    progressList.innerHTML = '';
    doneList.innerHTML = '';

    const grouped = {
        'planned': [],
        'in-progress': [],
        'done': []
    };

    tasks.forEach(task => {
        if (grouped[task.status]) {
            grouped[task.status].push(task);
        } else {
            grouped['planned'].push(task);
        }
    });

    renderGroup('planned', grouped['planned']);
    renderGroup('in-progress', grouped['in-progress']);
    renderGroup('done', grouped['done']);

    plannedCount.textContent = grouped['planned'].length;
    progressCount.textContent = grouped['in-progress'].length;
    doneCount.textContent = grouped['done'].length;

    if (editingId !== null) {
        const taskExists = tasks.some(t => t.id === editingId);
        if (!taskExists) {
            editingId = null;
        } else {
            setTimeout(() => {
                startEdit(editingId);
            }, 10);
        }
    }
}

function renderGroup(status, taskList) {
    const listElement = getListByStatus(status);

    taskList.forEach(task => {
        const li = document.createElement('li');
        li.dataset.id = task.id;
        li.draggable = true;

        const leftDiv = document.createElement('div');
        leftDiv.className = 'task-left';

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;

        span.ondblclick = function(e) {
            e.stopPropagation();
            startEdit(task.id);
        };

        leftDiv.appendChild(span);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️';
        deleteBtn.onclick = function(e) {
            e.stopPropagation();
            deleteTask(task.id);
        };

        li.appendChild(leftDiv);
        li.appendChild(deleteBtn);

        li.addEventListener('dragstart', function(e) {
            if (editingId !== null) {
                e.preventDefault();
                return;
            }
            e.dataTransfer.setData('text/plain', task.id);
            this.classList.add('dragging');
        });

        li.addEventListener('dragend', function(e) {
            this.classList.remove('dragging');
        });

        listElement.appendChild(li);
    });
}

document.querySelectorAll('.column').forEach(column => {
    column.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.classList.add('drag-over');
    });

    column.addEventListener('dragleave', function(e) {
        this.classList.remove('drag-over');
    });

    column.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('drag-over');

        if (editingId !== null) {
            alert('Сначала завершите редактирование задачи (нажмите Enter или Esc)');
            return;
        }

        const taskId = parseInt(e.dataTransfer.getData('text/plain'));
        if (!taskId) return;

        const newStatus = this.dataset.status;

        let taskFound = false;
        tasks = tasks.map(task => {
            if (task.id === taskId) {
                taskFound = true;
                return { ...task, status: newStatus };
            }
            return task;
        });

        if (taskFound) {
            save();
        }
    });
});

clearAllBtn.addEventListener('click', function() {
    if (tasks.length === 0) return;
    tasks = [];
    save();
});

function save() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

addBtn.addEventListener('click', addTask);

input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') addTask();
});

document.addEventListener('click', function(e) {
    if (editingId !== null) {
        const target = e.target;
        if (!target.classList.contains('edit-input')) {
            finishEdit();
        }
    }
});

tasks = tasks.map(task => {
    if (!task.status) {
        if (task.done === true) {
            return { id: task.id, text: task.text, status: 'done' };
        }
        return { id: task.id, text: task.text, status: 'planned' };
    }
    return task;
});

renderTasks();
