const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    conversationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Conversation',
        required: true,
        index: true
    },
    senderId: {
        type: String, // UUID from Postgres
        required: true
    },
    type: {
        type: String,
        enum: ['text', 'image', 'file', 'video', 'audio', 'system'],
        default: 'text'
    },
    content: {
        type: String, // Text message or File URL
        required: true
    },
    fileMetadata: {
        originalName: String,
        size: Number,
        mimeType: String
    },
    replyTo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message'
    },
    readBy: [{
        user: String, // User UUID
        at: { type: Date, default: Date.now }
    }],
    deletedFor: {
        type: [String], // Array of User UUIDs who 'deleted for me'
        default: []
    },
    isDeletedForAll: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Index for Pagination (fetch messages by conversation & time)
messageSchema.index({ conversationId: 1, createdAt: -1 });

module.exports = mongoose.model('Message', messageSchema);
