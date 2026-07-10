const { S3Client } = require('@aws-sdk/client-s3');

// Cloudflare R2 configuration for Secure+
const r2Client = new S3Client({
  region: 'auto',
  endpoint: 'https://bc5bf56aa2bfd2d8da28a1cc0dbf5bb0.r2.cloudflarestorage.com',
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

module.exports = r2Client;
