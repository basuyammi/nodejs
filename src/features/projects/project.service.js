const { Project, ProjectMember, ProjectAttachment } = require('./models');
const { User } = require('../auth/models');
const { sequelize } = require('../../config/db.postgres');
const Conversation = require('../chat/models/Conversation');
const { saveFileRecord } = require('../common/services/file.service');
const File = require('../common/models/File');

const createProject = async (projectData, creatorId, file = null) => {
    const t = await sequelize.transaction();
    try {
        const { name, code, description, managerId } = projectData;

        // 1. Create Project
        const project = await Project.create({
            name,
            code,
            description,
            createdBy: creatorId,
            updatedBy: creatorId
        }, { transaction: t });

        // 2. Add Creator (Admin) as Member
        await ProjectMember.create({
            projectId: project.id,
            userId: creatorId,
            isManager: false
        }, { transaction: t });

        // 3. Add Designated Manager
        if (managerId && managerId !== creatorId) {
            await ProjectMember.create({
                projectId: project.id,
                userId: managerId,
                isManager: true
            }, { transaction: t });
        }

        // 4. Create Group Chat in MongoDB
        const participants = [creatorId];
        if (managerId && managerId !== creatorId) participants.push(managerId);

        await Conversation.create({
            participants,
            isGroup: true,
            groupName: name,
            groupAdmins: [creatorId]
        });

        // 5. Handle File Attachment (Optional)
        if (file) {
            const fileRecord = await saveFileRecord(file, creatorId);
            await ProjectAttachment.create({
                projectId: project.id,
                fileId: fileRecord.id
            }, { transaction: t });
        }

        await t.commit();
        return project;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

const fetchAllProjects = async (user) => {
    const { role, id } = user;
    let options = {
        include: [
            { model: User, as: 'Members', attributes: ['id', 'name', 'email'] },
            { model: User, as: 'Creator', attributes: ['name'] }
        ]
    };

    if (role !== 'ADMIN') {
        options.include[0].where = { id };
        options.include[0].required = true;
    }

    return await Project.findAll(options);
};

const fetchProjectById = async (id) => {
    const project = await Project.findByPk(id, {
        include: [
            { model: User, as: 'Members', attributes: ['id', 'name', 'email'] },
            { model: User, as: 'Creator', attributes: ['name'] },
            { model: File, as: 'Attachments' }
        ]
    });
    if (!project) throw new Error('Project not found');
    return project;
};

const updateProject = async (projectId, updateData, userId, file = null) => {
    const t = await sequelize.transaction();
    try {
        const project = await Project.findByPk(projectId);
        if (!project) throw new Error('Project not found');

        const { name, code, description, status } = updateData;

        // 1. Unique Code Check (Strict)
        if (code && code !== project.code) {
            const existing = await Project.findOne({ where: { code } });
            if (existing) throw new Error('Project code already in use');
        }

        const oldName = project.name;

        // 2. Update Project
        await project.update({
            name: name || project.name,
            code: code || project.code,
            description: description !== undefined ? description : project.description,
            status: status || project.status,
            updatedBy: userId
        }, { transaction: t });

        // 3. Sync Chat Name if changed
        if (name && name !== oldName) {
            await Conversation.findOneAndUpdate(
                { groupName: oldName, isGroup: true },
                { groupName: name }
            );
        }

        // 4. Handle File Attachment (Optional)
        if (file) {
            const fileRecord = await saveFileRecord(file, userId);
            await ProjectAttachment.create({
                projectId: project.id,
                fileId: fileRecord.id
            }, { transaction: t });
        }

        await t.commit();
        return project;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

const deleteProject = async (projectId) => {
    const project = await Project.findByPk(projectId);
    if (!project) throw new Error('Project not found');
    return await project.destroy();
};

const addMemberToProject = async (projectId, memberData) => {
    const { userId, isManager } = memberData;

    // 1. Create Membership
    const member = await ProjectMember.create({
        projectId,
        userId,
        isManager: isManager || false
    });

    // 2. Sync Chat
    const project = await Project.findByPk(projectId);
    const conversation = await Conversation.findOne({ groupName: project.name, isGroup: true });

    if (conversation) {
        if (!conversation.participants.includes(userId)) {
            conversation.participants.push(userId);
            await conversation.save();
        }
    }

    return member;
};

const attachFileToProject = async (projectId, file, userId) => {
    const t = await sequelize.transaction();
    try {
        // 1. Save File Record
        const fileRecord = await saveFileRecord(file, userId);

        // 2. Link to Project
        await ProjectAttachment.create({
            projectId,
            fileId: fileRecord.id
        }, { transaction: t });

        await t.commit();
        return fileRecord;
    } catch (error) {
        await t.rollback();
        throw error;
    }
};

module.exports = {
    createProject,
    fetchAllProjects,
    fetchProjectById,
    updateProject,
    deleteProject,
    addMemberToProject,
    attachFileToProject
};
