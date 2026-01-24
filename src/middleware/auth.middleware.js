const jwt = require('jsonwebtoken');
const { User, Role, Permission, RolePermission } = require('../features/auth/models');
const { decryptPayload } = require('../utils/encryption');
require('dotenv').config();

const authenticateToken = async (req, res, next) => {
    // 1. Check Cookies (Primary for Web)
    let token = req.cookies.accessToken;

    // 2. Check Authorization Header (Fallback for non-web/test clients)
    if (!token) {
        const authHeader = req.headers['authorization'];
        token = authHeader && authHeader.split(' ')[1];
    }

    if (!token) return res.status(401).json({ success: false, message: 'No Token' });

    try {
        // Decrypt token if encrypted (access tokens from service are typically encrypted)
        if (token.includes(':')) {
            token = decryptPayload(token);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch User + Role + Matrix (Optimized)
        const user = await User.findByPk(decoded.id, {
            include: {
                model: Role,
                include: {
                    model: Permission // Get all permissions this role maps to
                }
            }
        });

        if (!user) return res.status(401).json({ success: false, message: 'Invalid User' });

        req.user = user; // Attach full user object
        next();
    } catch (error) {
        return res.status(403).json({ success: false, message: 'Invalid Token' });
    }
};

const authorize = (moduleSlug, action = 'read') => {
    return async (req, res, next) => {
        try {
            if (!req.user || !req.user.Role) {
                return res.status(403).json({ success: false, message: 'No Role Assigned' });
            }

            // 1. Find Permission ID for the requested Module
            const permission = await Permission.findOne({ where: { slug: moduleSlug } });
            if (!permission) {
                return res.status(500).json({ success: false, message: `Unknown Module: ${moduleSlug}` });
            }

            // 2. Check RolePermission Matrix
            const access = await RolePermission.findOne({
                where: {
                    RoleId: req.user.RoleId,
                    PermissionId: permission.id
                }
            });

            if (!access || !access[action]) {
                return res.status(403).json({
                    success: false,
                    message: `Access Denied: Cannot ${action} ${moduleSlug}`
                });
            }

            next();
        } catch (error) {
            console.error(error);
            res.status(500).json({ success: false, message: 'Authorization Error' });
        }
    };
};

module.exports = { authenticateToken, authorize };
