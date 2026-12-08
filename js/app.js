const STORAGE_KEY = 'taskflow_tasks_v1';
const taskList = document.getElementById('task-list');
const dialog = document.getElementById('task-dialog');
const form = document.getElementById('task-form');
const searchInput = document.getElementById('search');
const priorityFilter = document.getElementById('priority-filter');
const sortSelect = document.getElementById('sort');

let tasks = loadTasks();
let currentView = 'all';
let editingId = null;
let toastTimer;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
function dateOnly(date) {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function todayString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function escapeHTML(value='') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function formatDate(value) {
  if (!value) return 'No due date';
  return new Date(`${value}T00:00:00`).toLocaleDateString(undefined, {month:'short', day:'numeric', year:'numeric'});
}
function isOverdue(task) {
  return task.dueDate && !task.completed && dateOnly(`${task.dueDate}T00:00:00`) < dateOnly(new Date());
}
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
}
function updateStats() {
  const completed = tasks.filter(t => t.completed).length;
  const overdue = tasks.filter(isOverdue).length;
  document.getElementById('total-stat').textContent = tasks.length;
  document.getElementById('completed-stat').textContent = completed;
  document.getElementById('progress-stat').textContent = tasks.length - completed;
  document.getElementById('overdue-stat').textContent = overdue;
  document.getElementById('all-count').textContent = tasks.length;
}
function getVisibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  let result = tasks.filter(task => {
    const matchesView =
      currentView === 'all' ||
      (currentView === 'today' && task.dueDate === todayString() && !task.completed) ||
      (currentView === 'upcoming' && task.dueDate && task.dueDate > todayString() && !task.completed) ||
      (currentView === 'completed' && task.completed);
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(query);
    const matchesPriority = priorityFilter.value === 'all' || task.priority === priorityFilter.value;
    return matchesView && matchesSearch && matchesPriority;
  });
  const priorityRank = {high:0, medium:1, low:2};
  if (sortSelect.value === 'due') result.sort((a,b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  else if (sortSelect.value === 'priority') result.sort((a,b) => priorityRank[a.priority]-priorityRank[b.priority]);
  else result.sort((a,b) => b.createdAt-a.createdAt);
  return result;
}
function renderTasks() {
  const visible = getVisibleTasks();
  const titles = {all:'All tasks', today:'Today', upcoming:'Upcoming', completed:'Completed'};
  document.getElementById('list-title').innerHTML = `${titles[currentView]} <span id="visible-count">${visible.length}</span>`;
  taskList.innerHTML = visible.map(task => `
    <article class="task-card ${task.completed ? 'completed' : ''}">
      <input class="task-check" type="checkbox" aria-label="Mark ${escapeHTML(task.title)} as complete" data-action="toggle" data-id="${task.id}" ${task.completed ? 'checked' : ''}>
      <div class="task-main">
        <p class="task-title">${escapeHTML(task.title)}</p>
        ${task.description ? `<p class="task-description">${escapeHTML(task.description)}</p>` : ''}
        <div class="task-meta">
          <span class="priority ${task.priority}">${task.priority[0].toUpperCase()+task.priority.slice(1)} priority</span>
          <span class="due-label ${isOverdue(task) ? 'overdue' : ''}">${isOverdue(task) ? 'Overdue · ' : ''}${escapeHTML(formatDate(task.dueDate))}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn" data-action="edit" data-id="${task.id}" aria-label="Edit task" title="Edit">✎</button>
        <button class="icon-btn" data-action="delete" data-id="${task.id}" aria-label="Delete task" title="Delete">⌫</button>
      </div>
    </article>`).join('');
  document.getElementById('empty-state').classList.toggle('visible', visible.length === 0);
  taskList.style.display = visible.length ? 'grid' : 'none';
  updateStats();
}
function openDialog(task=null) {
  editingId = task ? task.id : null;
  form.reset();
  document.getElementById('dialog-heading').textContent = task ? 'Edit task' : 'Create a task';
  document.getElementById('title').value = task?.title || '';
  document.getElementById('description').value = task?.description || '';
  document.getElementById('priority').value = task?.priority || 'medium';
  document.getElementById('due-date').value = task?.dueDate || '';
  document.getElementById('form-error').textContent = '';
  dialog.showModal();
  document.getElementById('title').focus();
}
function closeDialog() { dialog.close(); editingId = null; }
function handleSubmit(event) {
  event.preventDefault();
  const title = document.getElementById('title').value.trim();
  if (!title) {
    document.getElementById('form-error').textContent = 'Please enter a task name.';
    return;
  }
  const data = {
    title,
    description: document.getElementById('description').value.trim(),
    priority: document.getElementById('priority').value,
    dueDate: document.getElementById('due-date').value
  };
  if (editingId) {
    tasks = tasks.map(t => t.id === editingId ? {...t, ...data} : t);
    showToast('Task updated successfully');
  } else {
    tasks.unshift({...data, id: `${Date.now()}-${Math.random().toString(16).slice(2)}`, completed:false, createdAt:Date.now()});
    showToast('Task added successfully');
  }
  saveTasks(); closeDialog(); renderTasks();
}
function handleTaskAction(event) {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  const id = control.dataset.id;
  const action = control.dataset.action;
  if (action === 'toggle') {
    tasks = tasks.map(t => t.id === id ? {...t, completed:control.checked} : t);
    showToast(control.checked ? 'Task completed' : 'Task moved back to in progress');
  } else if (action === 'edit') {
    const task = tasks.find(t => t.id === id);
    if (task) openDialog(task);
    return;
  } else if (action === 'delete') {
    if (!confirm('Delete this task? This cannot be undone.')) return;
    tasks = tasks.filter(t => t.id !== id);
    showToast('Task deleted');
  }
  saveTasks(); renderTasks();
}
document.querySelectorAll('.nav-link').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  currentView = button.dataset.view;
  renderTasks();
}));
document.getElementById('add-task').addEventListener('click', () => openDialog());
document.getElementById('empty-add').addEventListener('click', () => openDialog());
document.getElementById('close-dialog').addEventListener('click', closeDialog);
document.getElementById('cancel-dialog').addEventListener('click', closeDialog);
form.addEventListener('submit', handleSubmit);
taskList.addEventListener('click', handleTaskAction);
taskList.addEventListener('change', handleTaskAction);
searchInput.addEventListener('input', renderTasks);
priorityFilter.addEventListener('change', renderTasks);
sortSelect.addEventListener('change', renderTasks);
dialog.addEventListener('click', event => { if (event.target === dialog) closeDialog(); });

const now = new Date();
document.getElementById('today-date').textContent = now.toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric', year:'numeric'});
const hour = now.getHours();
document.getElementById('greeting').textContent = hour < 12 ? 'Good morning. Ready to focus?' : hour < 18 ? 'Good afternoon. Keep making progress.' : 'Good evening. Finish the day strong.';
document.getElementById('due-date').min = todayString();
renderTasks();
