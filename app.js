const input = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const taskList = document.getElementById('taskList');
const themeToggle = document.getElementById('themeToggle');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let editingId = null;

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-theme');
    if (themeToggle) themeToggle.checked = true;
}

renderTasks();

if (themeToggle) {
    themeToggle.addEventListener('change', function() {
        document.body.classList.toggle('dark-theme');
        if (document.body.classList.contains('dark-theme')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });
}

addBtn.addEventListener('click', addTask);

input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') addTask();
});

function addTask() {
    const text = input.value.trim();
    if (text === '') return;
    
    tasks.push({
        id: Date.now(),
        text: text,
        done: false
    });
    input.value = '';
    save();
}

function renderTasks() {
    taskList.innerHTML = '';
    tasks.forEach(function(task) {
        const li = document.createElement('li');
        li.className = task.done ? 'completed' : '';
        li.dataset.id = task.id;
        
        const leftDiv = document.createElement('div');
        leftDiv.className = 'task-left';
        
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = task.done;
        checkbox.onchange = function() {
            toggleTask(task.id);
        };
        
        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = task.text;
        span.ondblclick = function() {
            startEdit(task.id);
        };
        
        leftDiv.appendChild(checkbox);
        leftDiv.appendChild(span);
        
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = '🗑️';
        deleteBtn.onclick = function() {
            deleteTask(task.id);
        };
        
        li.appendChild(leftDiv);
        li.appendChild(deleteBtn);
        taskList.appendChild(li);
    });
    updateStats();
}

function toggleTask(id) {
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id == id) {
            tasks[i].done = !tasks[i].done;
            break;
        }
    }
    save();
}

function deleteTask(id) {
    var newTasks = [];
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id != id) {
            newTasks.push(tasks[i]);
        }
    }
    tasks = newTasks;
    save();
}

function startEdit(id) {
    if (editingId !== null) return;
    editingId = id;
    
    var li = document.querySelector('li[data-id="' + id + '"]');
    var span = li.querySelector('.task-text');
    var currentText = '';
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].id == id) {
            currentText = tasks[i].text;
            break;
        }
    }
    
    var input = document.createElement('input');
    input.type = 'text';
    input.className = 'edit-input';
    input.value = currentText;
    
    var leftDiv = li.querySelector('.task-left');
    leftDiv.replaceChild(input, span);
    input.focus();
    input.select();
    
    input.onblur = function() {
        finishEdit(id, input);
    };
    
    input.onkeydown = function(e) {
        if (e.key === 'Enter') {
            input.blur();
        }
        if (e.key === 'Escape') {
            editingId = null;
            save();
        }
    };
}

function finishEdit(id, input) {
    if (editingId === null) return;
    var text = input.value.trim();
    if (text !== '') {
        for (var i = 0; i < tasks.length; i++) {
            if (tasks[i].id == id) {
                tasks[i].text = text;
                break;
            }
        }
    }
    editingId = null;
    save();
}

function updateStats() {
    var total = tasks.length;
    var done = 0;
    for (var i = 0; i < tasks.length; i++) {
        if (tasks[i].done) done++;
    }
    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = done;
}

function save() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    renderTasks();
}

document.getElementById('clearAll').addEventListener('click', function() {
    if (tasks.length > 0) {
        tasks = [];
        save();
    }
});