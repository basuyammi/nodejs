const { sequelize } = require('../../../config/db.postgres');
const { Task, TaskComment } = require('../models');
const { User } = require('../../auth/models');

class TaskService {

    // Create Task
    async createTask(data, creatorId) {
        return await Task.create({
            ...data,
            createdBy: creatorId,
            updatedBy: creatorId
        });
    }

    // Update Task & log Revisions
    async updateTask(taskId, updates, actorId, actorName) {
        const t = await sequelize.transaction();
        try {
            const task = await Task.findByPk(taskId, {
                include: [{ model: User, as: 'Assignee', attributes: ['name'] }]
            });

            if (!task) throw new Error('Task not found');

            const revisions = [];

            // 1. Check Status Change
            if (updates.status && updates.status !== task.status) {
                revisions.push(`${actorName} has changed status ${task.status} to ${updates.status}`);
            }

            // 2. Check Assignment Change
            if (updates.assignedTo && updates.assignedTo !== task.assignedTo) {
                // Fetch new assignee name for the log
                const newAssignee = await User.findByPk(updates.assignedTo);
                const oldAssigneeName = task.Assignee ? task.Assignee.name : 'Unassigned';
                const newAssigneeName = newAssignee ? newAssignee.name : 'Unassigned';

                revisions.push(`${actorName} assigned from ${oldAssigneeName} to ${newAssigneeName}`);
            }

            // 3. Update Task
            await task.update({
                ...updates,
                updatedBy: actorId
            }, { transaction: t });

            // 4. Log Revisions (if any)
            if (revisions.length > 0) {
                // Create a comment for EACH revision or grouped? Grouped is cleaner for UI feed.
                // User requirement: "revisions... should be added to comment"
                for (const msg of revisions) {
                    await TaskComment.create({
                        taskId: task.id,
                        content: msg,
                        type: 'REVISION',
                        createdBy: actorId
                    }, { transaction: t });
                }
            }

            await t.commit();
            return task;
        } catch (error) {
            await t.rollback();
            throw error;
        }
    }

    async addComment(taskId, content, userId) {
        return await TaskComment.create({
            taskId,
            content,
            type: 'COMMENT',
            createdBy: userId
        });
    }

    async getTaskDetails(taskId) {
        return await Task.findByPk(taskId, {
            include: [
                { model: TaskComment, as: 'Comments', include: [{ model: User, as: 'Author', attributes: ['name', 'profilePicture'] }] },
                { model: User, as: 'Assignee', attributes: ['id', 'name', 'email', 'profilePicture'] },
                { model: User, as: 'Project', attributes: ['id', 'name'] }
                // Attachments to come
            ],
            order: [[{ model: TaskComment, as: 'Comments' }, 'createdAt', 'DESC']]
        });
    }
}

module.exports = new TaskService();
