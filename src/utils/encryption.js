const crypto = require('crypto');
require('dotenv').config();

// Ensure these are set in .env! 
// ENCRYPTION_KEY must be 32 bytes (64 hex chars)
// IV must be 16 bytes (32 hex chars) - or generated dynamically and prepended
const ALGORITHM = 'aes-256-cbc';
const ENCRYPTION_KEY = Buffer.from(process.env.ENCRYPTION_KEY || '1234567890123456789012345678901234567890123456789012345678901234', 'hex'); // 32 bytes
const IV_LENGTH = 16;

const encryptPayload = (text) => {
    try {
        if (typeof text === 'object') {
            text = JSON.stringify(text);
        }
        const iv = crypto.randomBytes(IV_LENGTH);
        const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
        let encrypted = cipher.update(text);
        encrypted = Buffer.concat([encrypted, cipher.final()]);

        // Return IV:EncryptedData
        return iv.toString('hex') + ':' + encrypted.toString('hex');
    } catch (error) {
        console.error('Encryption Error:', error);
        throw new Error('Encryption failed');
    }
};

const decryptPayload = (text) => {
    try {
        const textParts = text.split(':');
        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedText = Buffer.from(textParts.join(':'), 'hex');

        const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        const decryptedStr = decrypted.toString();
        try {
            return JSON.parse(decryptedStr);
        } catch (error) {
            return decryptedStr;
        }
    } catch (error) {
        console.error('Decryption Error:', error);
        throw new Error('Decryption failed or invalid payload');
    }
};

module.exports = { encryptPayload, decryptPayload };
