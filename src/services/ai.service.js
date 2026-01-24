const openai = require('../config/ai.config');

const generateChatResponse = async (prompt) => {
    if (!openai) {
        return `[Mock AI]: I received your message: "${prompt}". (Configure OPENAI_API_KEY to get real responses)`;
    }

    try {
        const completion = await openai.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "gpt-3.5-turbo", // Using standard efficient model
        });
        return completion.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI Error:', error);
        throw new Error('AI Service Failed');
    }
};

const summarizeText = async (text) => {
    if (!openai) {
        return `[Mock Summary]: This is a simulated summary of the provided text. (Original length: ${text.length} chars)`;
    }

    try {
        const completion = await openai.chat.completions.create({
            messages: [
                { role: "system", content: "You are a helpful assistant that summarizes text concisely." },
                { role: "user", content: `Summarize this: ${text}` }
            ],
            model: "gpt-3.5-turbo",
        });
        return completion.choices[0].message.content;
    } catch (error) {
        console.error('OpenAI Error:', error);
        throw new Error('AI Service Failed');
    }
};

module.exports = { generateChatResponse, summarizeText };
