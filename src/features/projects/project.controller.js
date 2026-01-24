const projectService = require('./project.service');

// @desc    Create a new Project (Admin Only)
const createProject = async (req, res) => {
    try {
        const project = await projectService.createProject(req.body, req.user.id, req.file);
        res.status(201).json({ success: true, data: project });
    } catch (error) {
        res.status(error.message.includes('already in use') ? 400 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Get All Projects (Admin: All, User: Assigned)
const getProjects = async (req, res) => {
    try {
        const projects = await projectService.fetchAllProjects(req.user);
        res.status(200).json({ success: true, count: projects.length, data: projects });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get Single Project
const getProjectById = async (req, res) => {
    try {
        const project = await projectService.fetchProjectById(req.params.id);
        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(error.message === 'Project not found' ? 404 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Update Project
const updateProject = async (req, res) => {
    try {
        const project = await projectService.updateProject(req.params.id, req.body, req.user.id, req.file);
        res.status(200).json({ success: true, data: project });
    } catch (error) {
        res.status(error.message === 'Project not found' ? 404 : error.message.includes('already in use') ? 400 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Delete Project
const deleteProject = async (req, res) => {
    try {
        await projectService.deleteProject(req.params.id);
        res.status(200).json({ success: true, message: 'Project deleted successfully' });
    } catch (error) {
        res.status(error.message === 'Project not found' ? 404 : 500).json({ success: false, message: error.message });
    }
};

// @desc    Add Member to Project
const addMember = async (req, res) => {
    try {
        const member = await projectService.addMemberToProject(req.params.projectId, req.body);
        res.status(200).json({ success: true, data: member });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Upload File to Project
const uploadProjectFile = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
        const fileRecord = await projectService.attachFileToProject(req.params.projectId, req.file, req.user.id);
        res.status(201).json({ success: true, data: fileRecord });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    addMember,
    uploadProjectFile
};
