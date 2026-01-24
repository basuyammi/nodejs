const { generateChatResponse, summarizeText } = require('../../services/ai.service');

// @desc    Chat with AI
// @route   POST /api/v1/ai/chat
const chat = async (req, res) => {
    try {
        const { message } = req.body;
        if (!message) return res.status(400).json({ success: false, message: 'Message required' });

        const response = await generateChatResponse(message);
        res.status(200).json({ success: true, data: response });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// @desc    Summarize Text
// @route   POST /api/v1/ai/summarize
const summarize = async (req, res) => {
    try {
        const { text } = req.body;
        if (!text) return res.status(400).json({ success: false, message: 'Text required' });

        const summary = await summarizeText(text);
        res.status(200).json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = { chat, summarize };
