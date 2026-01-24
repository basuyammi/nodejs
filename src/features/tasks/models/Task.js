const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const Task = sequelize.define('Task', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    projectId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'projects',
            key: 'id'
        }
    },
    title: {
        type: DataTypes.STRING,
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    },
    deadline: {
        type: DataTypes.DATE
    },
    status: {
        type: DataTypes.ENUM('OPEN', 'IN_PROGRESS', 'REOPEN', 'DONE'),
        defaultValue: 'OPEN'
    },
    priority: {
        type: DataTypes.ENUM('LOW', 'MEDIUM', 'HIGH'),
        defaultValue: 'MEDIUM'
    },
    assignedTo: {
        type: DataTypes.UUID,
        allowNull: true,
        references: {
            model: 'users',
            key: 'id'
        }
    },
    createdBy: {
        type: DataTypes.UUID,
        allowNull: false
    },
    updatedBy: {
        type: DataTypes.UUID,
        allowNull: true
    }
}, {
    paranoid: true,
    timestamps: true,
    tableName: 'tasks'
});

module.exports = Task;
