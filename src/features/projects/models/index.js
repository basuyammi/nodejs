const Project = require('./Project');
const ProjectMember = require('./ProjectMember');
const ProjectAttachment = require('./ProjectAttachment');
const { User } = require('../../auth/models');
const File = require('../../common/models/File');

// Project <-> User (Members)
Project.belongsToMany(User, { through: ProjectMember, foreignKey: 'projectId', as: 'Members' });
User.belongsToMany(Project, { through: ProjectMember, foreignKey: 'userId', as: 'Projects' });

// Project <-> File (Attachments)
Project.belongsToMany(File, { through: ProjectAttachment, foreignKey: 'projectId', as: 'Attachments' });
File.belongsToMany(Project, { through: ProjectAttachment, foreignKey: 'fileId' });

// Audit Associations
Project.belongsTo(User, { as: 'Creator', foreignKey: 'createdBy' });
Project.belongsTo(User, { as: 'Updater', foreignKey: 'updatedBy' });

File.belongsTo(User, { as: 'Uploader', foreignKey: 'createdBy' });

module.exports = { Project, ProjectMember, ProjectAttachment };
