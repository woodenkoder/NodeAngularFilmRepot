require('dotenv').config({ quiet: true });
const path = require('node:path');

const config = {
  env: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 8000,
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/NodeAngularFilm',
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:4200',
  appUrl: process.env.APP_URL || 'http://localhost:4200',
  // Folder of the Angular production build. When it exists, Express serves the front end too.
  frontendDir:
    process.env.FRONTEND_DIR ||
    path.join(__dirname, 'FrontAngularFilm', 'dist', 'FrontAngularFilm', 'browser'),
  tmdb: {
    apiToken: process.env.TMDB_API_TOKEN,
    apiKey: process.env.TMDB_API_KEY,
    language: process.env.TMDB_LANGUAGE || 'en-US',
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
  },
};

if (!config.jwtSecret) {
  if (config.env === 'production') {
    throw new Error('JWT_SECRET must be set in production.');
  }
  config.jwtSecret = 'dev-only-insecure-secret';
  if (config.env !== 'test') {
    console.warn('> JWT_SECRET is not set: using an insecure development secret.');
  }
}

module.exports = config;
