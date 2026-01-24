const { decryptPayload } = require('../utils/encryption');

const decryptRequest = (req, res, next) => {
    try {
        const encryptedPattern = /^[0-9a-fA-F]{32}:[0-9a-fA-F]+$/; // IV(32 chars/16 bytes hex) : Content

        const decryptRecursive = (obj) => {
            for (const key in obj) {
                if (typeof obj[key] === 'string' && encryptedPattern.test(obj[key])) {
                    // Found encrypted field
                    obj[key] = decryptPayload(obj[key]);
                } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                    // Recurse
                    decryptRecursive(obj[key]);
                }
            }
        };

        if (req.body) {
            decryptRecursive(req.body);
        }

        next();
    } catch (error) {
        return res.status(400).json({
            success: false,
            message: 'Decryption Error',
            error: error.message
        });
    }
};

module.exports = decryptRequest;
