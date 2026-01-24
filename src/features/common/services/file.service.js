const multer = require('multer');
const path = require('path');
const fs = require('fs');
const File = require('../models/File'); // Helper to save DB record

// Ensure upload directory exists
const uploadDir = 'uploads/projects/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage Configuration
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'file-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// Allow all files (Generic Project Attachments)
const uploadMiddleware = multer({
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 50 } // 50MB Limit
});

// Helper: Save File Record to Postgres
const saveFileRecord = async (fileObj, userId) => {
    return await File.create({
        originalName: fileObj.originalname,
        storedName: fileObj.filename,
        fileUrl: `/uploads/projects/${fileObj.filename}`, // Relative Public URL
        mimeType: fileObj.mimetype,
        size: fileObj.size,
        createdBy: userId
    });
};

module.exports = { uploadMiddleware, saveFileRecord };
