const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    profilePicture: {
        type: DataTypes.STRING,
        allowNull: true
    },
    phoneNumber: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    RoleId: {
        type: DataTypes.UUID,
        allowNull: true, // Allow null initially, but should be required logic-wise
        references: {
            model: 'roles',
            key: 'id'
        }
    },
    isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    status: {
        type: DataTypes.ENUM('ACTIVE', 'INACTIVE', 'BANNED'),
        defaultValue: 'ACTIVE'
    }
}, {
    timestamps: true,
    tableName: 'users'
});

module.exports = User;
