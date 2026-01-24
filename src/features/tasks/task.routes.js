const express = require('express');
const { createTask, updateTask, addComment, getTasksByProject, getTaskDetails, uploadTaskFile } = require('./task.controller');
const { authenticateToken, authorize } = require('../../middleware/auth.middleware');
const { uploadMiddleware } = require('../common/services/file.service');

const router = express.Router();

router.use(authenticateToken);

// Create Task
router.post('/', authorize('tasks', 'create'), createTask);

// Update Task
router.put('/:id', authorize('tasks', 'update'), updateTask);

// Add Comment
router.post('/:id/comments', authorize('tasks', 'update'), addComment);

// Get Project Tasks
router.get('/project/:projectId', authorize('tasks', 'read'), getTasksByProject);

// Get Details
router.get('/:id', authorize('tasks', 'read'), getTaskDetails);

// Upload Attachment
router.post('/:id/attachments', authorize('tasks', 'update'), uploadMiddleware.single('file'), uploadTaskFile);

module.exports = router;
