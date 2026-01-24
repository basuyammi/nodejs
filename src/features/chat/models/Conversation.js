const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema({
    participants: {
        type: [String], // Storage UUIDs of Postgres Users
        required: true,
        index: true
    },
    isGroup: {
        type: Boolean,
        default: false
    },
    groupName: {
        type: String,
        trim: true
    },
    groupAdmins: {
        type: [String] // UUIDs of Admins
    },
    lastMessage: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Message'
    }
}, { timestamps: true });

module.exports = mongoose.model('Conversation', conversationSchema);
