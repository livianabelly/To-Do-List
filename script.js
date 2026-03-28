const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

const lists = {
    fazer: document.getElementById('list-fazer'),
    fazendo: document.getElementById('list-fazendo'),
    feito: document.getElementById('list-feito')
};

let tasks = JSON.parse(localStorage.getItem('kanbanTarefas')) || [];

const saveTasks = () => {
    localStorage.setItem('kanbanTarefas', JSON.stringify(tasks));
};

const renderTasks = () => {

    Object.values(lists).forEach(list => list.innerHTML = '');

    tasks.forEach(task => {
        const li = document.createElement('li');
        li.classList.add('task-item');
        li.setAttribute('draggable', 'true');
        li.setAttribute('data-id', task.id);

        li.addEventListener('dragstart', () => li.classList.add('dragging'));
        li.addEventListener('dragend', () => li.classList.remove('dragging'));

        li.innerHTML = `
            <span>${task.text}</span>
            <div class="task-actions">
                <button class="delete-btn" onclick="removeTask(${task.id})">🗑️</button>
            </div>
        `;

        if (lists[task.status]) {
            lists[task.status].appendChild(li);
        }
    });

    clearAllBtn.style.display = tasks.length > 0 ? 'block' : 'none';
};

// --- ARRASTAR E SOLTAR ---
const setupColumnEvents = (column) => {
    column.addEventListener('dragover', (e) => {
        e.preventDefault();
        column.classList.add('drag-over');
    });

    column.addEventListener('dragleave', () => {
        column.classList.remove('drag-over');
    });

    column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.classList.remove('drag-over');
        
        const draggingTask = document.querySelector('.dragging');
        if (draggingTask) {
            const taskId = Number(draggingTask.getAttribute('data-id'));
            const newStatus = column.getAttribute('data-status');
            
            changeTaskStatus(taskId, newStatus);
        }
    });
};

// --- FUNÇÕES DE CONTROLE ---
const changeTaskStatus = (taskId, newStatus) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
        task.status = newStatus;
        saveTasks();
        renderTasks();
    }
};

const addTask = () => {
    const taskText = taskInput.value.trim();
    if (taskText !== '') {
        tasks.push({ id: Date.now(), text: taskText, status: 'fazer' });
        saveTasks();
        renderTasks();
        taskInput.value = '';
        taskInput.focus();
    }
};

const removeTask = (taskId) => {
    tasks = tasks.filter(t => t.id !== taskId);
    saveTasks();
    renderTasks();
};

// --- INICIALIZAÇÃO ---

Object.values(lists).forEach(column => setupColumnEvents(column));

addBtn.addEventListener('click', addTask);
clearAllBtn.addEventListener('click', () => {
    if (confirm('Deseja limpar todas as tarefas?')) {
        tasks = [];
        saveTasks();
        renderTasks();
    }
});

taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTask();
});

renderTasks();