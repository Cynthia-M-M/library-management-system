import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import * as classValidator from 'class-validator';
import * as classTransformer from 'class-transformer';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const allowedOrigins = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((origin) => origin.trim()).filter(Boolean)
    : true;

  // Enable CORS (restricted to FRONTEND_URL when configured, open for local dev otherwise)
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // Enable Global ValidationPipe with whitelist: true to strip non-DTO properties
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      validatorPackage: classValidator as any,
      transformerPackage: classTransformer as any,
    }),
  );

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Library API is running on: http://localhost:${port}`);
}

bootstrap();
