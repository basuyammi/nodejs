const userService = require('./user.service');

// @desc    Get All Users
const getAllUsers = async (req, res) => {
    try {
        const users = await userService.fetchAllUsers();
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get Single User
const getUserById = async (req, res) => {
    try {
        const user = await userService.fetchUserById(req.params.id);
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        res.status(error.message === 'User not found' ? 404 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Create User
const createUser = async (req, res) => {
    try {
        const user = await userService.createNewUser(req.body);
        res.status(201).json({ success: true, message: 'User created successfully', data: user });
    } catch (error) {
        res.status(error.message.includes('exists') ? 400 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Update User
const updateUser = async (req, res) => {
    try {
        const user = await userService.updateUserRecord(req.params.id, req.body, req.user.id);
        res.status(200).json({ success: true, message: 'User updated successfully', data: user });
    } catch (error) {
        const status = error.message.includes('not found') ? 404 : (error.message.includes('cannot edit') ? 403 : (error.message.includes('exists') ? 400 : 500));
        res.status(status).json({ success: false, message: error.message });
    }
};

// @desc    Delete User
const deleteUser = async (req, res) => {
    try {
        await userService.deleteUserRecord(req.params.id, req.user.id);
        res.status(200).json({ success: true, message: 'User deactivated successfully' });
    } catch (error) {
        const status = error.message.includes('not found') ? 404 : (error.message.includes('cannot delete') ? 403 : 500);
        res.status(status).json({ success: false, message: error.message });
    }
};

// @desc    Get All Roles
const getRoles = async (req, res) => {
    try {
        const roles = await userService.fetchAllRoles();
        res.status(200).json({ success: true, data: roles });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Upload Profile Picture
const uploadAvatar = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'Please upload a file' });

        const user = await userService.fetchUserById(req.user.id);
        user.profilePicture = req.file.path;
        await user.save();

        res.status(200).json({
            success: true,
            message: 'Profile picture uploaded',
            data: { profilePicture: user.profilePicture }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, uploadAvatar, getRoles };
