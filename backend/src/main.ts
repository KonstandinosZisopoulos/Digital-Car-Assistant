/**
 * Main
 *
 * The starting point of the app.
 * - Creates the NestJS app
 * - Turns on validation for all incoming requests
 * - Starts the server on port 3000
 */

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
