const { sequelize, connectPostgres } = require('../config/db.postgres');
const { User, Role, Permission, RolePermission } = require('../features/auth/models');
const { hashPassword } = require('../features/auth/auth.service');
require('dotenv').config();

const initRBAC = async () => {
    try {
        await connectPostgres();

        // 1. Define Modules (Permissions)
        const modules = [
            { name: 'User Management', slug: 'users' },
            { name: 'Project Management', slug: 'projects' },
            { name: 'Task Management', slug: 'tasks' }
        ];

        const createdModules = {};
        for (const mod of modules) {
            const [perm] = await Permission.findOrCreate({
                where: { slug: mod.slug },
                defaults: mod
            });
            createdModules[mod.slug] = perm;
        }

        // 2. Define Roles
        const rolesDef = ['ADMIN', 'PROJECT_MANAGER', 'MEMBER'];
        const createdRoles = {};

        for (const roleName of rolesDef) {
            const [role] = await Role.findOrCreate({ where: { name: roleName } });
            createdRoles[roleName] = role;
        }

        // 3. Define Matrix (RolePermissions)
        // ADMIN: All Access
        for (const modSlug in createdModules) {
            await RolePermission.findOrCreate({
                where: {
                    RoleId: createdRoles['ADMIN'].id,
                    PermissionId: createdModules[modSlug].id
                },
                defaults: { create: true, read: true, update: true, delete: true }
            });
        }

        // PROJECT_MANAGER: Projects (Full) + Users (Read)
        await RolePermission.findOrCreate({
            where: { RoleId: createdRoles['PROJECT_MANAGER'].id, PermissionId: createdModules['projects'].id },
            defaults: { create: true, read: true, update: true, delete: false }
        });
        await RolePermission.findOrCreate({
            where: { RoleId: createdRoles['PROJECT_MANAGER'].id, PermissionId: createdModules['users'].id },
            defaults: { create: false, read: true, update: false, delete: false }
        });

        // MEMBER: Projects (Read)
        await RolePermission.findOrCreate({
            where: { RoleId: createdRoles['MEMBER'].id, PermissionId: createdModules['projects'].id },
            defaults: { create: false, read: true, update: false, delete: false }
        });

        // PROJECT_MANAGER: Tasks (Create, Read, Update)
        await RolePermission.findOrCreate({
            where: { RoleId: createdRoles['PROJECT_MANAGER'].id, PermissionId: createdModules['tasks'].id },
            defaults: { create: true, read: true, update: true, delete: false }
        });

        // MEMBER: Tasks (Read)
        await RolePermission.findOrCreate({
            where: { RoleId: createdRoles['MEMBER'].id, PermissionId: createdModules['tasks'].id },
            defaults: { create: false, read: true, update: false, delete: false }
        });

        console.log('✅ RBAC Matrix Initialized.');

        // 4. Seed Admin User
        const adminEmail = 'byammi6@gmail.com';
        const existingAdmin = await User.findOne({ where: { email: adminEmail } });

        if (!existingAdmin) {
            const password = 'Password@123';
            const hashedPassword = await hashPassword(password);

            await User.create({
                name: 'Super Admin',
                email: adminEmail,
                phoneNumber: '+917411013011',
                password: hashedPassword,
                RoleId: createdRoles['ADMIN'].id,
                isVerified: true,
                status: 'ACTIVE'
            });
            console.log('✅ Admin user created with ADMIN Role.');
        } else {
            // Update existing admin just in case
            if (existingAdmin.RoleId !== createdRoles['ADMIN'].id) {
                existingAdmin.RoleId = createdRoles['ADMIN'].id;
                await existingAdmin.save();
                console.log('⚠️  Admin user Role updated.');
            }
        }

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeder Failed:', error);
        process.exit(1);
    }
};

initRBAC();
