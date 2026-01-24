const express = require('express');
const { chat, summarize } = require('./ai.controller');
const { authenticateToken } = require('../../middleware/auth.middleware');

const router = express.Router();

router.use(authenticateToken);

router.post('/chat', chat);
router.post('/summarize', summarize);

module.exports = router;
