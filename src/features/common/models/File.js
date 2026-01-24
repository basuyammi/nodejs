const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const File = sequelize.define('File', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    originalName: {
        type: DataTypes.STRING,
        allowNull: false
    },
    storedName: {
        type: DataTypes.STRING, // S3 Key or Local Filename
        allowNull: false
    },
    fileUrl: {
        type: DataTypes.STRING, // Full Public URL
        allowNull: false
    },
    mimeType: {
        type: DataTypes.STRING
    },
    size: {
        type: DataTypes.INTEGER // In Bytes
    },
    createdBy: {
        type: DataTypes.UUID,
        allowNull: true // System uploads could be null, but mostly User ID
    },
    updatedBy: {
        type: DataTypes.UUID,
        allowNull: true
    }
}, {
    paranoid: true, // Soft Delete
    timestamps: true,
    tableName: 'files'
});

module.exports = File;
