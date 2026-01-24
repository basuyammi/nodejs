const Task = require('./Task');
const TaskComment = require('./TaskComment');
const TaskAttachment = require('./TaskAttachment');
const { Project } = require('../../projects/models');
const { User } = require('../../auth/models');
const File = require('../../common/models/File');

// Task <-> Project
Project.hasMany(Task, { foreignKey: 'projectId', as: 'Tasks' });
Task.belongsTo(Project, { foreignKey: 'projectId', as: 'Project' });

// Task <-> User (Assignee)
User.hasMany(Task, { foreignKey: 'assignedTo', as: 'AssignedTasks' });
Task.belongsTo(User, { foreignKey: 'assignedTo', as: 'Assignee' });

// Task <-> Comments
Task.hasMany(TaskComment, { foreignKey: 'taskId', as: 'Comments' });
TaskComment.belongsTo(Task, { foreignKey: 'taskId' });

TaskComment.belongsTo(User, { foreignKey: 'createdBy', as: 'Author' });

// Task <-> File (Attachments)
Task.belongsToMany(File, { through: TaskAttachment, foreignKey: 'taskId', as: 'Attachments' });
File.belongsToMany(Task, { through: TaskAttachment, foreignKey: 'fileId' });

module.exports = { Task, TaskComment, TaskAttachment };
