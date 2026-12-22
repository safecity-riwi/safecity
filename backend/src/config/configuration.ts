export default () => ({
  cloudinary: {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    secure: true,
  },
  evidence: {
    maxBytes: Number(process.env.EVIDENCE_MAX_FILE_SIZE_MB ?? 5) * 1024 * 1024,
    maxPerType: Number(process.env.EVIDENCE_MAX_PER_TYPE ?? 3),
    origin:
      process.env.API_PUBLIC_ORIGIN ?? 'http://localhost:' + process.env.PORT,
  },
  app: {
    name: process.env.APP_NAME,
    environment: process.env.NODE_ENV,
    port: Number(process.env.PORT),
    prefix: process.env.API_PREFIX,
    corsOrigin: process.env.CORS_ORIGIN,
  },

  database: {
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT),
    name: process.env.DATABASE_NAME,
    username: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
  },

  jwt: {
    secret: process.env.JWT_SECRET?.trim(),
    expiresIn: Number(process.env.JWT_EXPIRES_IN ?? 3600),
  },
});
