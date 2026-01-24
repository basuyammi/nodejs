const { sendSESEmail } = require('./aws.service');

const sendEmail = async (to, subject, text, html) => {
    // 1. Check if AWS Credentials are configured
    if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_SES_FROM_EMAIL) {
        try {
            console.log(`📧 Sending SES Email to ${to}...`);
            const msgId = await sendSESEmail([to], subject, html || text);
            console.log(`✅ Email Sent via SES! Message ID: ${msgId}`);
            return { success: true, provider: 'SES', messageId: msgId };
        } catch (error) {
            console.error('⚠️ Failed to send via SES, falling back to console mock.');
            // Fallback logic below...
        }
    }

    // 2. Mock Email (Development / Fallback)
    console.log('==================================================');
    console.log(`MOCK EMAIL SERVICE`);
    console.log(`To: ${to}`);
    console.log(`Subject: ${subject}`);
    console.log(`Body: ${text}`);
    console.log('==================================================');
    return { success: true, provider: 'MOCK' };
};

const sendOtpEmail = async (email, otp) => {
    const subject = 'Your Login OTP';
    const text = `Your OTP is: ${otp}. It expires in 5 minutes.`;
    const html = `<h3>Your Login OTP</h3><p>Your OTP is: <strong>${otp}</strong></p><p>It expires in 5 minutes.</p>`;

    return await sendEmail(email, subject, text, html);
};

const sendSms = async (phoneNumber, message) => {
    // TODO: Integrate AWS SNS
    console.log(`📱 [MOCK SMS] To: ${phoneNumber} | Message: ${message}`);
};

module.exports = { sendEmail, sendOtpEmail, sendSms };
