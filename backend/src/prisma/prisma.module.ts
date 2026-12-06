/**
 * Prisma Module
 *
 * Gives the whole app access to the database.
 * Thanks to @Global(), any module can use PrismaService
 * without adding PrismaModule to its own imports.
 */

import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
})
export class PrismaModule {}
