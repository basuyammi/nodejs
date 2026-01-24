const { PutObjectCommand } = require('@aws-sdk/client-s3');
const { SendEmailCommand } = require('@aws-sdk/client-ses');
const { s3Client, sesClient } = require('../config/aws.config');

const uploadToS3 = async (bucketName, key, body, contentType) => {
    try {
        const command = new PutObjectCommand({
            Bucket: bucketName,
            Key: key,
            Body: body,
            ContentType: contentType
        });
        await s3Client.send(command);
        return `https://${bucketName}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
    } catch (error) {
        console.error('AWS S3 Upload Error:', error);
        throw error;
    }
};

const sendSESEmail = async (toAddresses, subject, bodyHtml) => {
    try {
        const command = new SendEmailCommand({
            Source: process.env.AWS_SES_FROM_EMAIL, // Must be verified in SES
            Destination: {
                ToAddresses: toAddresses // Array of strings
            },
            Message: {
                Subject: { Data: subject },
                Body: {
                    Html: { Data: bodyHtml }
                }
            }
        });
        const response = await sesClient.send(command);
        return response.MessageId;
    } catch (error) {
        console.error('AWS SES Email Error:', error);
        throw error;
    }
};

module.exports = { uploadToS3, sendSESEmail };
