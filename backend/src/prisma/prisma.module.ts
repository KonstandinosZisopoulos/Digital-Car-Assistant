/**
 * Prisma Module
 *
 * Gives the whole app access to the database.
 * Thanks to @Global(), any module can use PrismaService
 * without adding PrismaModule to its own imports.
 */

import { Global, Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}