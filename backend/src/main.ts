/**
 * Main
 *
 * The entry point of the backend. This file runs first.
 * - Creates the NestJS app from AppModule
 * - Checks every incoming request with ValidationPipe:
 *   - removes fields that are not in the DTO
 *   - returns an error if unknown fields are sent
 *   - converts the request data to the right types
 * - Allows requests from the frontend (CORS, FRONTEND_URL in .env)
 * - Sets up Swagger at /api to see and test the endpoints
 * - Starts the server on the PORT from .env (default: 3000)
 */

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow only our frontend to call this API from the browser
  app.enableCors({
    origin: [process.env.FRONTEND_URL ?? 'http://localhost:3001'],
  });

  // Turn on validation so every request is checked against its DTO before it reaches the controllers.
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Swagger: a web page to see and test all API endpoints at /api
  const config = new DocumentBuilder()
    .setTitle('Digital Car Assistant API')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
