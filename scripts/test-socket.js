const io = require('socket.io-client');
const axios = require('axios');

const API_URL = 'http://localhost:5000/api/v1';
const SOCKET_URL = 'http://localhost:5000';

const testSocket = async () => {
    try {
        console.log('1. Logging in to get Token...');
        const response = await axios.post(`${API_URL}/auth/login`, {
            email: 'byammi6@gmail.com', // Admin user
            password: 'Password@123'
        });

        // The exact path to the token depends on your encryption logic changes
        // Assuming current structure: data.accessToken (which might be encrypted) 
        // OR plain if you decided to return it plain.
        // Wait, current Auth Controller returns:
        // data: { ... accessToken: ENCRYPTED }
        // BUT, encryption middleware decrypts REQUESTS, it doesn't auto-decrypt incoming responses for the client.
        // Since this script is a "client", it technically needs to handle the encrypted token if I encrypted it.
        // HOWEVER, I recently changed it so accessToken IS encrypted.
        // Let's assume for this test script we need to decrypt it or I should have not encrypted it for the test script to be simple.

        // Actually, the server decrypt middleware only handles REQUEST BODIES.
        // The CLIENT is responsible for decrypting the response.
        // Since I don't want to import the decryption logic here (it requires secret key), 
        // I will temporarily assume the response returns a usable token OR I will fetch the token from the DATABASE directly via a different method if needed.

        // WAIT. If I encrypted the accessToken in the response, I CANNOT use it here without decrypting it.
        // And I don't have the key easily accessible in this script without duplicating env vars.
        // Workaround: I will fetch the logs to see if it works, OR I will just pass the "encrypted" string and mock the Verify logic?
        // No, `jwt.verify` will fail if I pass a random encrypted hex string.

        // SOLUTION: The User requested "Encrypt Decrypt only sensitive data".
        // The `accessToken` IS sensitive data.
        // I should probably skip full decryption simulation here and manualy log the Token from the server console for testing,
        // OR better: I will require the encryption utils here since I am in the same project context.

        // TEMPORARY DEBUG LOG
        console.log('DEBUG: Login Response Data:', JSON.stringify(response.data.data, null, 2));

        const { decryptPayload } = require('../src/utils/encryption');
        require('dotenv').config();

        if (!process.env.ENCRYPTION_KEY) {
            console.error('❌ ERROR: ENCRYPTION_KEY is missing from environment variables.');
            process.exit(1);
        }

        const encryptedToken = response.data.data.accessToken;

        if (!encryptedToken) {
            throw new Error('No access token found in response');
        }

        const accessToken = decryptPayload(encryptedToken);

        console.log('2. Token Obtained (and decrypted):', accessToken.substring(0, 20) + '...');

        console.log('3. Connecting to Socket...');
        const socket = io(SOCKET_URL, {
            auth: {
                token: accessToken
            }
        });

        socket.on('connect', () => {
            console.log('✅ Connected to Socket Server! ID:', socket.id);
            console.log('Test Passed.');
            socket.disconnect();
        });

        socket.on('connect_error', (err) => {
            console.error('❌ Connection Error:', err.message);
            process.exit(1);
        });

    } catch (error) {
        console.error('❌ Test Failed:', error.response ? error.response.data : error.message);
    }
};

testSocket();
