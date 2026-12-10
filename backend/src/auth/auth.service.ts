/**
 * Auth Service
 *
 * The logic for user accounts.
 * - register: hashes the password and creates a new user (409 if the email exists)
 * The password is never saved as plain text and never returned.
 */
import { ConflictException, Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async register(registerDto: RegisterDto) {
    const email = registerDto.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(registerDto.password, 10);

    try {
      return await this.prisma.user.create({
        data: { email, passwordHash },
        select: { id: true, email: true, createdAt: true },
      });
    } catch (error) {
      // P2002 = unique rule broken (the email already exists)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('This email is already registered');
      }
      throw error;
    }
  }
}
