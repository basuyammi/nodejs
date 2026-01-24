const OpenAI = require('openai');
require('dotenv').config();

let openai = null;

if (process.env.OPENAI_API_KEY) {
    openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
    console.log('✅ OpenAI Client Initialized');
} else {
    console.log('⚠️ OPENAI_API_KEY missing. AI features will be Mocked.');
}

module.exports = openai;
