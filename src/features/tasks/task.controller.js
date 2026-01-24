const taskService = require('./services/task.service');
const { ProjectMember } = require('../projects/models');
const { Task, TaskAttachment } = require('./models');
const { sequelize } = require('../../config/db.postgres');

// @desc    Create Task
// @route   POST /api/v1/tasks
const createTask = async (req, res) => {
    try {
        const { projectId, title, description, deadline, priority, assignedTo } = req.body;
        const userId = req.user.id; // Creator

        // 1. Check if User is Member of Project
        const isMember = await ProjectMember.findOne({ where: { projectId, userId } });
        if (!isMember && req.user.role !== 'ADMIN') {
            return res.status(403).json({ success: false, message: 'Not authorized to add tasks to this project' });
        }

        const task = await taskService.createTask({
            projectId, title, description, deadline, priority, assignedTo
        }, userId);

        res.status(201).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Update Task (Status/Assignee with Auto-Revisions)
// @route   PUT /api/v1/tasks/:id
const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const userId = req.user.id;
        const userName = req.user.name; // For Revision Log

        // Authorization check logic could be here or in middleware
        // For simplicity, assuming if you can access the route (Member), you can update (RBAC 'tasks', 'update')

        const task = await taskService.updateTask(id, updates, userId, userName);
        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Add Comment
// @route   POST /api/v1/tasks/:id/comments
const addComment = async (req, res) => {
    try {
        const { id } = req.params;
        const { content } = req.body;
        const userId = req.user.id;

        const comment = await taskService.addComment(id, content, userId);
        res.status(201).json({ success: true, data: comment });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get Tasks by Project
// @route   GET /api/v1/tasks/project/:projectId
const getTasksByProject = async (req, res) => {
    try {
        const { projectId } = req.params;
        const userId = req.user.id;

        // Access Check
        const isMember = await ProjectMember.findOne({ where: { projectId, userId } });
        if (!isMember && req.user.role !== 'ADMIN') {
            return res.status(403).json({ success: false, message: 'Access Denied' });
        }

        const tasks = await Task.findAll({
            where: { projectId },
            order: [['createdAt', 'DESC']]
        });

        res.status(200).json({ success: true, count: tasks.length, data: tasks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get Task Details
// @route   GET /api/v1/tasks/:id
const getTaskDetails = async (req, res) => {
    try {
        const { id } = req.params;
        const task = await taskService.getTaskDetails(id);

        if (!task) return res.status(404).json({ success: false, message: 'Task not found' });

        // Access Check (Ideally cache membership or use query filter, but fetching project member here is safe)
        const userId = req.user.id;
        const isMember = await ProjectMember.findOne({ where: { projectId: task.projectId, userId } });
        if (!isMember && req.user.role !== 'ADMIN') {
            return res.status(403).json({ success: false, message: 'Access Denied' });
        }

        res.status(200).json({ success: true, data: task });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Upload File to Task
// @route   POST /api/v1/tasks/:id/attachments
const uploadTaskFile = async (req, res) => {
    const t = await sequelize.transaction();
    try {
        const { id } = req.params;
        const userId = req.user.id;
        const file = req.file;

        if (!file) return res.status(400).json({ success: false, message: 'No file uploaded' });

        // Authorization Warning: Controller should check if user is allowed to edit task.
        // Assuming Middleware handles this or strict service check.

        // 1. Save File
        const { saveFileRecord } = require('../../common/services/file.service');
        const fileRecord = await saveFileRecord(file, userId);

        // 2. Link to Task
        await TaskAttachment.create({
            taskId: id,
            fileId: fileRecord.id
        }, { transaction: t });

        await t.commit();
        res.status(201).json({ success: true, data: fileRecord });
    } catch (error) {
        await t.rollback();
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { createTask, updateTask, addComment, getTasksByProject, getTaskDetails, uploadTaskFile };

