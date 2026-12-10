/**
 * Auth Service
 *
 * The logic for user accounts.
 * - register: hashes the password and creates a new user (409 if the email exists)
 * - login: checks email and password and returns a JWT token (401 if wrong)
 * - getMe: returns the logged-in user and their car
 * - deleteMe: deletes the user's account and their car (GDPR)
 * The password is never saved as plain text and never returned.
 */
import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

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

  async login(loginDto: LoginDto) {
    const email = loginDto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });

    // Same message for wrong email and wrong password, so nobody can
    // find out which emails are registered
    const passwordOk =
      user && (await bcrypt.compare(loginDto.password, user.passwordHash));

    if (!user || !passwordOk) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      email: user.email,
    });

    return { accessToken };
  }

  // Returns the logged-in user with their car (car is null if they have none)
  async getMe(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, createdAt: true, car: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // Deletes the user's account. Their car is deleted too (onDelete: Cascade)
  async deleteMe(userId: number) {
    await this.getMe(userId);

    await this.prisma.user.delete({ where: { id: userId } });
  }
}
