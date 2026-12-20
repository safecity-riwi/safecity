export default () => ({
  app: {
    name: process.env.APP_NAME,
    environment: process.env.NODE_ENV,
    port: Number(process.env.PORT),
    prefix: process.env.API_PREFIX,
    corsOrigin: process.env.CORS_ORIGIN,
  },
});
