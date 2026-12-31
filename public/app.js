tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Plus Jakarta Sans"', 'sans-serif']
            }
        }
    }
};

let currentMode = 'login';

function switchTab(mode) {
    currentMode = mode;
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const authBtn = document.getElementById('auth-btn');
    const alertBox = document.getElementById('alert-box');

    alertBox.classList.add('hidden');

    if (mode === 'login') {
        tabLogin.className = 'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all bg-indigo-600 text-white shadow';
        tabRegister.className = 'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all text-slate-400 hover:text-white';
        authBtn.innerText = 'Đăng nhập';
    } else {
        tabRegister.className = 'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all bg-indigo-600 text-white shadow';
        tabLogin.className = 'flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all text-slate-400 hover:text-white';
        authBtn.innerText = 'Đăng ký';
    }
}

function showAlert(message, isSuccess = false) {
    const alertBox = document.getElementById('alert-box');
    alertBox.className = `mb-6 p-4 rounded-xl text-sm ${isSuccess ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`;
    alertBox.innerText = message;
    alertBox.classList.remove('hidden');
}

async function checkAuth() {
    try {
        const res = await fetch('/api/check-auth');
        const data = await res.json();

        if (data.isAuthenticated) {
            showTodoApp(data.username);
        } else {
            showAuthApp();
        }
    } catch (err) {
        console.error(err);
    }
}

function showAuthApp() {
    document.getElementById('auth-container').classList.remove('hidden');
    document.getElementById('todo-container').classList.add('hidden');
    document.getElementById('user-info').classList.add('hidden');
}

function showTodoApp(username) {
    document.getElementById('auth-container').classList.add('hidden');
    document.getElementById('todo-container').classList.remove('hidden');
    document.getElementById('user-info').classList.remove('hidden');
    document.getElementById('username-display').innerText = username;
    loadTasks();
}

async function handleAuth(e) {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const endpoint = currentMode === 'login' ? '/api/login' : '/api/register';

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();

        if (!res.ok) {
            showAlert(data.error || 'Đã có lỗi xảy ra.');
            return;
        }

        if (currentMode === 'register') {
            showAlert('Đăng ký thành công! Hãy đăng nhập.', true);
            switchTab('login');
        } else {
            showTodoApp(data.username);
        }
    } catch (err) {
        showAlert('Không thể kết nối đến server.');
    }
}

async function logout() {
    try {
        await fetch('/api/logout', { method: 'POST' });
        showAuthApp();
    } catch (err) {
        console.error(err);
    }
}

async function loadTasks() {
    try {
        const res = await fetch('/api/tasks');
        const tasks = await res.json();
        renderTasks(tasks);
    } catch (err) {
        console.error(err);
    }
}

function renderTasks(tasks) {
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const taskCount = document.getElementById('task-count');

    taskCount.innerText = `${tasks.length} công việc`;

    if (tasks.length === 0) {
        taskList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');
    taskList.innerHTML = tasks.map(task => `
        <div class="flex items-center justify-between p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition-all group">
            <div class="flex items-center space-x-3.5 flex-grow mr-4">
                <input type="checkbox" ${task.completed ? 'checked' : ''} onclick="toggleTask(${task.id}, ${!task.completed})" class="w-5 h-5 rounded border-slate-700 bg-slate-900 text-indigo-600 focus:ring-indigo-500 cursor-pointer">
                <span class="${task.completed ? 'line-through text-slate-500' : 'text-slate-200'} text-sm font-medium break-all">${escapeHtml(task.title)}</span>
            </div>
            <button onclick="deleteTask(${task.id})" class="text-slate-500 hover:text-red-400 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>
    `).join('');
}

async function addTask(e) {
    e.preventDefault();
    const input = document.getElementById('task-input');
    const title = input.value.trim();

    if (!title) return;

    try {
        const res = await fetch('/api/tasks', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title })
        });

        if (res.ok) {
            input.value = '';
            loadTasks();
        }
    } catch (err) {
        console.error(err);
    }
}

async function toggleTask(id, completed) {
    try {
        await fetch(`/api/tasks/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ completed })
        });
        loadTasks();
    } catch (err) {
        console.error(err);
    }
}

async function deleteTask(id) {
    try {
        await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
        loadTasks();
    } catch (err) {
        console.error(err);
    }
}

function escapeHtml(str) {
    return str.replace(/[&<>'"]/g,
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

checkAuth();
