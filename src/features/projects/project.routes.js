const express = require('express');
const { createProject, getProjects, getProjectById, updateProject, deleteProject, addMember, uploadProjectFile } = require('./project.controller');
const { authenticateToken, authorize } = require('../../middleware/auth.middleware');
const { uploadMiddleware } = require('../common/services/file.service');

const router = express.Router();

router.use(authenticateToken);

// Create: Admin Only
router.post('/', authorize('projects', 'create'), uploadMiddleware.single('file'), createProject);

// Read: All Users (Filtered by Logic)
router.get('/', authorize('projects', 'read'), getProjects);
router.get('/:id', authorize('projects', 'read'), getProjectById);

// Update/Delete: Admin or Manager
router.put('/:id', authorize('projects', 'update'), uploadMiddleware.single('file'), updateProject);
router.delete('/:id', authorize('projects', 'delete'), deleteProject);

// Add Member: Admin or Manager
router.post('/:projectId/members', authorize('projects', 'update'), addMember);

// Upload Attachment: Member/PM
router.post('/:projectId/attachments', uploadMiddleware.single('file'), uploadProjectFile);

module.exports = router;
