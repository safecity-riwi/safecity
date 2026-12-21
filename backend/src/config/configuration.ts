export default () => ({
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
