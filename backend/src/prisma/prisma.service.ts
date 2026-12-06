/**
 * Prisma Service
 *
 * Connects the NestJS app to the PostgreSQL database using Prisma.
 * - Reads DATABASE_URL from the .env file
 * - Opens the database connection when the app starts
 * - Closes the connection when the app stops
 *
 * Other services use it to read and write data,
 * for example: this.prisma.car.create(...)
 */

import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(config: ConfigService) {
    const adapter = new PrismaPg({
      connectionString: config.getOrThrow<string>('DATABASE_URL'),
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
