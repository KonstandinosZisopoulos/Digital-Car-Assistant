/**
 * JWT Auth Guard
 *
 * Protects endpoints so only logged-in users can use them.
 * - Reads the token from the "Authorization: Bearer <token>" header
 * - Returns 401 if the token is missing, fake or expired
 * - If the token is valid, saves the user info in request.user
 */
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

// The data we put inside the token at login
export interface JwtPayload {
  sub: number;
  email: string;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: JwtPayload }>();
    const token = this.getTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('You need to log in');
    }

    try {
      request.user = await this.jwtService.verifyAsync<JwtPayload>(token);
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }

    return true;
  }

  // "Bearer eyJhbGci..." -> "eyJhbGci..."
  private getTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
