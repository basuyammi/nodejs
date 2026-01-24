const Conversation = require('./models/Conversation');
const Message = require('./models/Message');
const { getIO } = require('../../socket');
const { User } = require('../auth/models'); // Postgres User Model

// Helper: Check if two users share a project
const checkSharedProject = async (userA, userB) => {
    // 1. Admins logic handled before calling this, or handle here
    // But caller will handle 'isAdmin'.

    // 2. Query Junction Table
    const { sequelize } = require('../../config/db.postgres');
    const [results] = await sequelize.query(`
        SELECT 1 
        FROM project_members pm1 
        JOIN project_members pm2 ON pm1."projectId" = pm2."projectId" 
        WHERE pm1."userId" = :userA 
        AND pm2."userId" = :userB 
        LIMIT 1
    `, {
        replacements: { userA, userB }
    });

    return results.length > 0;
};

// @desc    Send Message
// @route   POST /api/v1/chat/message
const sendMessage = async (req, res) => {
    try {
        const { conversationId, recipientId, content, type, replyTo } = req.body;
        const senderId = req.user.id; // From Middleware
        const senderRole = req.user.role;

        let conversation;

        // 1. Find or Create Conversation
        if (conversationId) {
            conversation = await Conversation.findById(conversationId);
            if (!conversation) return res.status(404).json({ success: false, message: 'Conversation not found' });

            // Security: Must be participant
            const isParticipant = conversation.participants.includes(senderId);
            if (!isParticipant && senderRole !== 'ADMIN') {
                return res.status(403).json({ success: false, message: 'Not a participant' });
            }
        } else if (recipientId) {
            // Security: Check capability to message this user
            if (senderRole !== 'ADMIN') {
                const canChat = await checkSharedProject(senderId, recipientId);
                if (!canChat) {
                    return res.status(403).json({ success: false, message: 'You can only chat with members of your projects' });
                }
            }

            // Check for existing 1-on-1
            conversation = await Conversation.findOne({
                isGroup: false,
                participants: { $all: [senderId, recipientId] }
            });

            if (!conversation) {
                conversation = await Conversation.create({
                    participants: [senderId, recipientId],
                    isGroup: false
                });
            }
        }

        if (!conversation) return res.status(400).json({ status: false, message: 'Recipient or Conversation ID required' });

        // 2. Create Message
        const message = await Message.create({
            conversationId: conversation._id,
            senderId,
            content,
            type: type || 'text',
            replyTo,
            readBy: [{ user: senderId, at: new Date() }] // Sender has read it
        });

        // 3. Update Conversation
        conversation.lastMessage = message._id;
        await conversation.save();

        // 4. Emit Socket Event
        const io = getIO();
        const payload = { ...message.toObject() };

        // Notify all participants
        conversation.participants.forEach(pId => {
            if (pId !== senderId) {
                io.to(`user:${pId}`).emit('new_message', payload);
            }
        });

        res.status(201).json({ success: true, data: message });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Get Chat History (Paginated)
// @route   GET /api/v1/chat/:conversationId
const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;
        const { before, limit = 20 } = req.query; // Cursor Pagination

        const query = { conversationId, deletedFor: { $ne: req.user.id } }; // Filter deleted messages
        if (before) {
            query.createdAt = { $lt: new Date(before) };
        }

        const messages = await Message.find(query)
            .sort({ createdAt: -1 })
            .limit(parseInt(limit))
            .lean();

        // Manually Populate Sender Info from Postgres (Optional/Optimized)
        // For strictly simple chat, sending senderId is enough, frontend maps it.
        // For completeness, we could map it here, but it adds latency.
        // Let's return raw messages for now, assuming Client has User Store.

        res.status(200).json({ success: true, data: messages.reverse() });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Delete Message
// @route   DELETE /api/v1/chat/:messageId
const deleteMessage = async (req, res) => {
    try {
        const { mode } = req.query; // 'me' or 'all'
        const userId = req.user.id;
        const message = await Message.findById(req.params.messageId);

        if (!message) return res.status(404).json({ success: false, message: 'Not Found' });

        if (mode === 'all') {
            // Only Sender or Admin can delete for all
            // Ideally check Group Admin too
            if (message.senderId !== userId) { // Simple check
                return res.status(403).json({ success: false, message: 'Unauthorized' });
            }
            message.isDeletedForAll = true;
            message.content = 'This message was deleted'; // Obscure content
            message.type = 'system';

            // Emit Delete Event
            const io = getIO();
            const conversation = await Conversation.findById(message.conversationId);
            conversation.participants.forEach(pId => {
                io.to(`user:${pId}`).emit('message_deleted', { messageId: message._id, mode: 'all' });
            });

        } else {
            // Delete for Me
            if (!message.deletedFor.includes(userId)) {
                message.deletedFor.push(userId);
            }
        }

        await message.save();
        res.status(200).json({ success: true, message: 'Deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { sendMessage, getMessages, deleteMessage };
