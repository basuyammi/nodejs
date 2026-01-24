const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const TaskComment = sequelize.define('TaskComment', {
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
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    type: {
        type: DataTypes.ENUM('COMMENT', 'REVISION'),
        defaultValue: 'COMMENT'
    },
    createdBy: {
        type: DataTypes.UUID, // User who made the comment or change
        allowNull: false
    },
    updatedBy: {
        type: DataTypes.UUID,
        allowNull: true
    }
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'task_comments'
});

module.exports = TaskComment;
