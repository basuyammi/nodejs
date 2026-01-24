const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/db.postgres');

const RolePermission = sequelize.define('RolePermission', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    RoleId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'roles',
            key: 'id'
        }
    },
    PermissionId: {
        type: DataTypes.UUID,
        allowNull: false,
        references: {
            model: 'permissions',
            key: 'id'
        }
    },
    create: { type: DataTypes.BOOLEAN, defaultValue: false },
    read: { type: DataTypes.BOOLEAN, defaultValue: false },
    update: { type: DataTypes.BOOLEAN, defaultValue: false },
    delete: { type: DataTypes.BOOLEAN, defaultValue: false }
}, {
    timestamps: true,
    tableName: 'role_permissions'
});

module.exports = RolePermission;
