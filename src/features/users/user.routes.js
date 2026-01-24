const express = require('express');
const { getAllUsers, getUserById, createUser, updateUser, deleteUser, uploadAvatar, getRoles } = require('./user.controller');
const { authenticateToken, authorize } = require('../../middleware/auth.middleware');
const validate = require('../../middleware/validate.middleware');
const { updateUserSchema } = require('./user.validator');
const decryptRequest = require('../../middleware/encryption.middleware');
const upload = require('../../services/upload.service');

const router = express.Router();

// Base: /api/v1/users
// Authentication is required for all
router.use(authenticateToken);

// Apply Matrix Authorization
router.post('/avatar', upload.single('avatar'), uploadAvatar); // Any authenticated user can upload their own avatar
router.get('/roles', getRoles);
router.get('/', authorize('users', 'read'), getAllUsers);
router.post('/', authorize('users', 'create'), decryptRequest, createUser);
router.get('/:id', authorize('users', 'read'), getUserById);
router.put('/:id', authorize('users', 'update'), decryptRequest, validate(updateUserSchema), updateUser);
router.delete('/:id', authorize('users', 'delete'), deleteUser);

module.exports = router;
