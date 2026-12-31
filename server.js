const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const session = require('express-session');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
    secret: 'fullstack-todo-secret-key-2027',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 day
}));

// Database Setup
const dbFile = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbFile, (err) => {
    if (err) {
        console.error('Lỗi kết nối SQLite:', err.message);
    } else {
        console.log('Đã kết nối cơ sở dữ liệu SQLite thành công.');
        initDb();
    }
});

function initDb() {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )`);

    db.run(`CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        completed INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);
}

// Authentication Middleware
function requireAuth(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    res.status(401).json({ error: 'Vui lòng đăng nhập để tiếp tục.' });
}

// --- API ROUTES ---

// Đăng ký
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);
    db.run(`INSERT INTO users (username, password) VALUES (?, ?)`, [username, hashedPassword], function(err) {
        if (err) {
            return res.status(400).json({ error: 'Tên đăng nhập đã tồn tại.' });
        }
        res.json({ success: true, message: 'Đăng ký thành công!' });
    });
});

// Đăng nhập
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' });
    }

    db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, user) => {
        if (err || !user || !bcrypt.compareSync(password, user.password)) {
            return res.status(401).json({ error: 'Tên đăng nhập hoặc mật khẩu không đúng.' });
        }

        req.session.userId = user.id;
        req.session.username = user.username;
        res.json({ success: true, username: user.username, message: 'Đăng nhập thành công!' });
    });
});

// Kiểm tra trạng thái đăng nhập
app.get('/api/check-auth', (req, res) => {
    if (req.session && req.session.userId) {
        res.json({ isAuthenticated: true, username: req.session.username });
    } else {
        res.json({ isAuthenticated: false });
    }
});

// Đăng xuất
app.post('/api/logout', (req, res) => {
    req.session.destroy(() => {
        res.json({ success: true, message: 'Đã đăng xuất.' });
    });
});

// Lấy danh sách công việc của user đang đăng nhập
app.get('/api/tasks', requireAuth, (req, res) => {
    db.all(`SELECT * FROM tasks WHERE user_id = ? ORDER BY id DESC`, [req.session.userId], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Lỗi server khi lấy danh sách công việc.' });
        }
        res.json(rows);
    });
});

// Thêm công việc mới
app.post('/api/tasks', requireAuth, (req, res) => {
    const { title } = req.body;
    if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'Tiêu đề công việc không được để trống.' });
    }

    db.run(`INSERT INTO tasks (user_id, title) VALUES (?, ?)`, [req.session.userId, title.trim()], function(err) {
        if (err) {
            return res.status(500).json({ error: 'Lỗi server khi thêm công việc.' });
        }
        res.json({ id: this.lastID, title: title.trim(), completed: 0 });
    });
});

// Cập nhật trạng thái hoàn thành công việc
app.put('/api/tasks/:id', requireAuth, (req, res) => {
    const taskId = req.params.id;
    const { completed } = req.body;

    db.run(`UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?`, [completed ? 1 : 0, taskId, req.session.userId], function(err) {
        if (err || this.changes === 0) {
            return res.status(404).json({ error: 'Không tìm thấy công việc hoặc không có quyền.' });
        }
        res.json({ success: true });
    });
});

// Xóa công việc
app.delete('/api/tasks/:id', requireAuth, (req, res) => {
    const taskId = req.params.id;

    db.run(`DELETE FROM tasks WHERE id = ? AND user_id = ?`, [taskId, req.session.userId], function(err) {
        if (err || this.changes === 0) {
            return res.status(404).json({ error: 'Không tìm thấy công việc hoặc không có quyền.' });
        }
        res.json({ success: true });
    });
});

// Khởi động server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại http://localhost:${PORT}`);
});
