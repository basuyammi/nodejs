const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const ProjectAttachment = sequelize.define('ProjectAttachment', {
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
    tableName: 'project_attachments'
});

module.exports = ProjectAttachment;
