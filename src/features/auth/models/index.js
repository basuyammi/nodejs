const User = require('./User');
const Role = require('./Role');
const Permission = require('./Permission');
const RolePermission = require('./RolePermission');

// Associations
Role.hasMany(User, { foreignKey: 'RoleId' });
User.belongsTo(Role, { foreignKey: 'RoleId' });

Role.belongsToMany(Permission, { through: RolePermission, foreignKey: 'RoleId' });
Permission.belongsToMany(Role, { through: RolePermission, foreignKey: 'PermissionId' });

Role.hasMany(RolePermission, { foreignKey: 'RoleId' });
RolePermission.belongsTo(Role, { foreignKey: 'RoleId' });

Permission.hasMany(RolePermission, { foreignKey: 'PermissionId' });
RolePermission.belongsTo(Permission, { foreignKey: 'PermissionId' });

module.exports = { User, Role, Permission, RolePermission };
