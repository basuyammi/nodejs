const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const Project = sequelize.define('Project', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    code: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.TEXT
    },
    status: {
        type: DataTypes.ENUM('ACTIVE', 'ARCHIVED', 'COMPLETED'),
        defaultValue: 'ACTIVE'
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
    tableName: 'projects'
});

module.exports = Project;
