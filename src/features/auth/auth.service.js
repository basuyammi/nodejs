const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Role, Permission, RolePermission, Otp } = require('./models');
const { encryptPayload, decryptPayload } = require('../../utils/encryption');
const { sendEmailC } = require('../../services/notification.service');
const crypto = require('crypto');
require('dotenv').config();

const hashPassword = async (password) => {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
};

const comparePassword = async (password, hashedPassword) => {
    return await bcrypt.compare(password, hashedPassword);
};

const generateToken = (userId, roleId) => {
    return jwt.sign(
        { id: userId, roleId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '15m' }
    );
};

const generateRefreshToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.REFRESH_TOKEN_SECRET,
        { expiresIn: process.env.REFRESH_TOKEN_EXPIRE || '7d' }
    );
};

/**
 * Common logic to format user data, generate tokens, and set permissions
 */
const prepareAuthResponse = async (user) => {
    // Ensure Role is loaded
    if (!user.Role && user.RoleId) {
        user = await User.findByPk(user.id, { include: Role });
    }

    const accessToken = generateToken(user.id, user.RoleId);
    const refreshToken = generateRefreshToken(user.id);

    // Fetch user's permissions via Role
    let permissions = [];
    if (user.Role) {
        const rolePermissions = await RolePermission.findAll({
            where: { RoleId: user.Role.id },
            include: [{ model: Permission, attributes: ['slug'] }],
            attributes: ['create', 'read', 'update', 'delete']
        });

        permissions = rolePermissions.map(rp => ({
            resource: rp.Permission.slug,
            create: rp.create,
            read: rp.read,
            update: rp.update,
            delete: rp.delete
        }));
    }

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.Role ? user.Role.name : null,
            permissions
        },
        accessToken: encryptPayload(accessToken),
        refreshToken
    };
};

const registerUser = async (userData) => {
    let { name, email, password, phoneNumber } = userData;

    // Decrypt if necessary (incoming from client)
    if (password && password.includes(':')) {
        password = decryptPayload(password);
    }

    const userExists = await User.findOne({
        where: { [require('sequelize').Op.or]: [{ email }, { phoneNumber }] }
    });

    if (userExists) {
        const field = userExists.email === email ? 'Email' : 'Phone number';
        throw new Error(`${field} already exists`);
    }

    const hashedPassword = await hashPassword(password);
    const memberRole = await Role.findOne({ where: { name: 'MEMBER' } });

    const user = await User.create({
        name,
        email,
        password: hashedPassword,
        phoneNumber,
        RoleId: memberRole ? memberRole.id : null
    });

    return await prepareAuthResponse(user);
};

const loginUser = async (email, password) => {
    if (password && password.includes(':')) {
        password = decryptPayload(password);
    }

    const user = await User.findOne({ where: { email }, include: Role });
    if (!user) throw new Error('Invalid credentials');

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) throw new Error('Invalid credentials');

    return await prepareAuthResponse(user);
};

const sendOtp = async (email) => {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error('User not found');

    const otpCode = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.destroy({ where: { email } });
    await Otp.create({ email, otp: otpCode, expiresAt });

    await sendEmailC(email, 'Your OTP Code', `Your OTP is: ${otpCode}`);
    return true;
};

const verifyOtp = async (email, otp) => {
    const validOtp = await Otp.findOne({ where: { email, otp } });
    if (!validOtp) throw new Error('Invalid OTP');

    if (validOtp.expiresAt < new Date()) {
        throw new Error('OTP Expired');
    }

    const user = await User.findOne({ where: { email }, include: Role });
    await validOtp.destroy();

    return await prepareAuthResponse(user);
};

const refreshToken = async (token) => {
    const decoded = jwt.verify(token, process.env.REFRESH_TOKEN_SECRET);
    const user = await User.findByPk(decoded.id, { include: Role });
    if (!user) throw new Error('Invalid User');

    return await prepareAuthResponse(user);
};

const forgotPassword = async (email) => {
    const user = await User.findOne({ where: { email } });
    if (!user) throw new Error('User not found');

    const otpCode = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 mins for password reset

    await Otp.destroy({ where: { email } });
    await Otp.create({ email, otp: otpCode, expiresAt });

    await sendEmailC(email, 'Password Reset OTP', `Your password reset OTP is: ${otpCode}. This will expire in 10 minutes.`);
    return true;
};

module.exports = {
    hashPassword,
    comparePassword,
    generateToken,
    generateRefreshToken,
    encryptPayload,
    decryptPayload,
    prepareAuthResponse,
    registerUser,
    loginUser,
    sendOtp,
    verifyOtp,
    refreshToken,
    forgotPassword
};
