const STORAGE_KEY = 'todolist_tasks';

let tasks = loadTasks();
let currentFilter = 'all';

const taskForm = document.getElementById('task-form');
const taskInput = document.getElementById('task-input');
const taskList = document.getElementById('task-list');
const taskCount = document.getElementById('task-count');
const clearBtn = document.getElementById('clear-completed');
const dateDisplay = document.getElementById('date-display');
const filterBtns = document.querySelectorAll('.filter-btn');

function init() {
  renderDate();
  renderTasks();

  taskForm.addEventListener('submit', handleAddTask);
  clearBtn.addEventListener('click', handleClearCompleted);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderTasks();
    });
  });
}

function renderDate() {
  const options = { weekday: 'long', day: 'numeric', month: 'long' };
  dateDisplay.textContent = new Date().toLocaleDateString('pt-BR', options);
}

function handleAddTask(e) {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  const task = { id: Date.now(), text, completed: false };
  tasks.unshift(task);
  saveTasks();
  renderTasks();
  taskInput.value = '';
  taskInput.focus();
}

function handleToggle(id) {
  tasks = tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
  saveTasks();
  renderTasks();
}

function handleDelete(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function handleClearCompleted() {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
}

function getFilteredTasks() {
  if (currentFilter === 'active') return tasks.filter(t => !t.completed);
  if (currentFilter === 'completed') return tasks.filter(t => t.completed);
  return tasks;
}

function renderTasks() {
  const filtered = getFilteredTasks();
  taskList.innerHTML = '';

  if (filtered.length === 0) {
    const messages = {
      all: { icon: '📋', text: 'Nenhuma tarefa ainda. Adicione uma acima!' },
      active: { icon: '✅', text: 'Nenhuma tarefa pendente.' },
      completed: { icon: '🎉', text: 'Nenhuma tarefa concluída ainda.' },
    };
    const { icon, text } = messages[currentFilter];
    taskList.innerHTML = `<li class="empty-state"><span>${icon}</span>${text}</li>`;
  } else {
    filtered.forEach(task => {
      const li = document.createElement('li');
      li.className = `task-item${task.completed ? ' completed' : ''}`;
      li.dataset.id = task.id;
      li.innerHTML = `
        <div class="task-checkbox" role="checkbox" aria-checked="${task.completed}" tabindex="0" title="Marcar como ${task.completed ? 'pendente' : 'concluída'}"></div>
        <span class="task-text">${escapeHtml(task.text)}</span>
        <button class="delete-btn" title="Remover tarefa" aria-label="Remover">&#x2715;</button>
      `;
      li.querySelector('.task-checkbox').addEventListener('click', () => handleToggle(task.id));
      li.querySelector('.task-checkbox').addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') handleToggle(task.id);
      });
      li.querySelector('.delete-btn').addEventListener('click', () => handleDelete(task.id));
      taskList.appendChild(li);
    });
  }

  updateCount();
}

function updateCount() {
  const pending = tasks.filter(t => !t.completed).length;
  const total = tasks.length;
  taskCount.textContent = total === 0
    ? 'Nenhuma tarefa'
    : `${pending} de ${total} pendente${pending !== 1 ? 's' : ''}`;
  clearBtn.style.display = tasks.some(t => t.completed) ? 'inline' : 'none';
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

init();
