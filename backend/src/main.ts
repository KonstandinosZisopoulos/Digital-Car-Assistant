/**
 * Main
 *
 * The entry point of the backend. This file runs first.
 * - Creates the NestJS app from AppModule
 * - Checks every incoming request with ValidationPipe:
 *   - removes fields that are not in the DTO
 *   - returns an error if unknown fields are sent
 *   - converts the request data to the right types
 * - Starts the server on the PORT from .env (default: 3000)
 */

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
    // Turn on validation so every request is checked before it reaches the controllers.
  app.useGlobalPipes(    
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
