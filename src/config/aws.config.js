const { S3Client } = require('@aws-sdk/client-s3');
const { SESClient } = require('@aws-sdk/client-ses');
require('dotenv').config();

const config = {
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
};

// Initialize S3 Client
const s3Client = new S3Client(config);

// Initialize SES Client
const sesClient = new SESClient(config);

module.exports = { s3Client, sesClient };
