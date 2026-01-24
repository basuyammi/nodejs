const admin = require('firebase-admin');
require('dotenv').config();

let firebaseApp = null;

if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_PRIVATE_KEY && process.env.FIREBASE_CLIENT_EMAIL) {
    try {
        firebaseApp = admin.initializeApp({
            credential: admin.credential.cert({
                projectId: process.env.FIREBASE_PROJECT_ID,
                clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
                // Handle Private Key line breaks for .env
                privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
            })
        });
        console.log('✅ Firebase Admin Initialized');
    } catch (error) {
        console.error('❌ Firebase Init Failed:', error.message);
    }
} else {
    console.log('⚠️ Firebase Config missing in .env. Firebase features will be Mocked.');
}

module.exports = { admin, firebaseApp };
