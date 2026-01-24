const express = require('express');
const { sendMessage, getMessages, deleteMessage } = require('./chat.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(authenticateToken);

router.post('/message', sendMessage);
router.get('/:conversationId', getMessages);
router.delete('/:messageId', deleteMessage);

module.exports = router;
