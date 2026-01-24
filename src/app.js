const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { v4: uuidv4 } = require('uuid');

const cookieParser = require('cookie-parser');
const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: 'http://localhost:5173', // Vite Frontend Port
    credentials: true // Allow Cookies
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static('uploads')); // Serve uploaded files

// Routes
app.use('/api/v1/auth', require('./features/auth/auth.routes'));
app.use('/api/v1/users', require('./features/users/user.routes'));
app.use('/api/v1/projects', require('./features/projects/project.routes')); // Projects
app.use('/api/v1/tasks', require('./features/tasks/task.routes')); // Tasks
app.use('/api/v1/chat', require('./features/chat/chat.routes'));
app.use('/api/v1/ai', require('./features/ai/ai.routes'));

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = app;
