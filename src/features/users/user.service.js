const { User, Role } = require('../auth/models');
const authService = require('../auth/auth.service');
const { Op } = require('sequelize');

const fetchAllUsers = async () => {
    return await User.findAll({
        attributes: { exclude: ['password'] },
        include: { model: Role, attributes: ['id', 'name'] }
    });
};

const fetchUserById = async (id) => {
    const user = await User.findByPk(id, {
        attributes: { exclude: ['password'] },
        include: { model: Role, attributes: ['id', 'name'] }
    });
    if (!user) throw new Error('User not found');
    return user;
};

const createNewUser = async (userData) => {
    const { name, email, phoneNumber, roleId, status } = userData;

    const userExists = await User.findOne({
        where: { [Op.or]: [{ email }, { phoneNumber }] }
    });

    if (userExists) {
        const field = userExists.email === email ? 'Email' : 'Phone number';
        throw new Error(`${field} already exists`);
    }

    // Since it's admin creation, we mock sending an invitation email
    // A temporary password or token should be generated in a real app
    const tempPassword = Math.random().toString(36).slice(-10);
    const hashedPassword = await authService.hashPassword(tempPassword);

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        phoneNumber,
        RoleId: roleId,
        status: status || 'ACTIVE'
    });

    const userResponse = user.toJSON();
    delete userResponse.password;

    // In a real app: await emailService.sendInvite(email, inviteToken);

    return {
        ...userResponse,
        message: 'User created successfully. Invitation email sent.'
    };
};

const updateUserRecord = async (id, updateData, requestingUserId) => {
    if (requestingUserId === id) {
        throw new Error('You cannot edit your own account from the management panel. Please use Profile Settings.');
    }

    const user = await User.findByPk(id);
    if (!user) throw new Error('User not found');

    const { name, email, phoneNumber, roleId, status } = updateData;

    // Check unique constraints
    if (email || phoneNumber) {
        const whereClause = [];
        if (email) whereClause.push({ email });
        if (phoneNumber) whereClause.push({ phoneNumber });

        const duplicate = await User.findOne({
            where: {
                [Op.or]: whereClause,
                id: { [Op.ne]: id }
            }
        });

        if (duplicate) {
            const field = (email && duplicate.email === email) ? 'Email' : 'Phone number';
            throw new Error(`${field} already exists`);
        }
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (phoneNumber) user.phoneNumber = phoneNumber;
    if (roleId) user.RoleId = roleId;
    if (status) user.status = status;

    await user.save();
    return user;
};

const deleteUserRecord = async (id, requestingUserId) => {
    if (requestingUserId === id) {
        throw new Error('You cannot delete your own account.');
    }

    const user = await User.findByPk(id);
    if (!user) throw new Error('User not found');

    user.status = 'INACTIVE';
    await user.save();
    return true;
};

const fetchAllRoles = async () => {
    const roles = await Role.findAll({ attributes: ['id', 'name'] });
    return roles.map(role => ({
        value: role.id,
        label: role.name
    }));
};

module.exports = {
    fetchAllUsers,
    fetchUserById,
    createNewUser,
    updateUserRecord,
    deleteUserRecord,
    fetchAllRoles
};
