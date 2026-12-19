import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';

import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  const port = configService.getOrThrow<number>('app.port');
  const prefix = configService.getOrThrow<string>('app.prefix');
  const corsOrigin = configService.getOrThrow<string>('app.corsOrigin');
  const appName = configService.getOrThrow<string>('app.name');
  const environment = configService.getOrThrow<string>('app.environment');

  // Global API prefix
  app.setGlobalPrefix(prefix);

  // CORS configuration
  app.enableCors({
    origin: corsOrigin,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Global DTO validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  //Global exception handling
  app.useGlobalFilters(new HttpExceptionFilter());

  // Swagger documentation
  if (environment !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(appName)
      .setDescription('REST API for SafeCity citizen reporting platform')
      .setVersion('0.1.0')
      .addBearerAuth()
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);

    SwaggerModule.setup('docs', app, document);
  }

  await app.listen(port);

  logger.log(`${appName} running on http://localhost:${port}`);
  logger.log(`Environment: ${environment}`);
  logger.log(`API prefix: /${prefix}`);

  if (environment !== 'production') {
    logger.log(`Swagger: http://localhost:${port}/docs`);
  }
}

await bootstrap();
