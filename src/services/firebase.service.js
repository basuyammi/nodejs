const { admin, firebaseApp } = require('../config/firebase.config');

const verifyFirebaseToken = async (idToken) => {
    if (!firebaseApp) {
        if (process.env.NODE_ENV === 'development') {
            console.log('ℹ️ [Mock] Firebase Verify:', idToken.substring(0, 10) + '...');
            return { uid: 'mock-firebase-uid', phone_number: '+919999999999', email: 'mock@firebase.com' };
        }
        throw new Error('Firebase not configured');
    }

    try {
        const decodedToken = await admin.auth().verifyIdToken(idToken);
        return decodedToken;
    } catch (error) {
        console.error('Firebase Token Verification Error:', error);
        throw new Error('Invalid Firebase Token');
    }
};

const sendPushNotification = async (token, title, body, data = {}) => {
    if (!firebaseApp) {
        console.log(`ℹ️ [Mock] FCM Push to ${token}: ${title} - ${body}`);
        return true;
    }

    const message = {
        notification: { title, body },
        data,
        token
    };

    try {
        const response = await admin.messaging().send(message);
        return response;
    } catch (error) {
        console.error('FCM Error:', error);
        return null;
    }
};

module.exports = { verifyFirebaseToken, sendPushNotification };
