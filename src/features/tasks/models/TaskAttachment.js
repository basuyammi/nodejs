const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const TaskAttachment = sequelize.define('TaskAttachment', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    taskId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'tasks',
            key: 'id'
        }
    },
    fileId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'files',
            key: 'id'
        }
    }
}, {
    timestamps: true,
    tableName: 'task_attachments'
});

module.exports = TaskAttachment;
