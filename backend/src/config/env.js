require('dotenv').config();

function mustGet(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env var: ${name}`);
  return v;
}

function get(name, fallback = undefined) {
  const v = process.env[name];
  return v == null || v === '' ? fallback : v;
}

const env = {
  nodeEnv: get('NODE_ENV', 'development'),
  port: Number(get('PORT', 5000)),

  db: {
    host: mustGet('DB_HOST'),
    port: Number(process.env.DB_PORT || 3306),
    user: mustGet('DB_USER'),
    password: process.env.DB_PASSWORD || '',
    database: mustGet('DB_NAME'),
  },

  jwt: {
    accessSecret: mustGet('JWT_ACCESS_SECRET'),
    refreshSecret: mustGet('JWT_REFRESH_SECRET'),
    accessTtl: process.env.JWT_ACCESS_TTL || '15m',
    refreshTtl: process.env.JWT_REFRESH_TTL || '30d',
  },

  cookies: {
    refreshName: get('REFRESH_COOKIE_NAME', 'refreshToken'),
    secure: String(get('COOKIE_SECURE', '')).toLowerCase() === 'true',
  },

  cors: {
    clientOrigin: get('CLIENT_ORIGIN', 'http://localhost:3000'),
  },

  cloudinary: {
    cloudName: get('CLOUDINARY_CLOUD_NAME', ''),
    apiKey: get('CLOUDINARY_API_KEY', ''),
    apiSecret: get('CLOUDINARY_API_SECRET', ''),
  },
};

module.exports = { env };
