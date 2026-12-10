/**
 * Current User Decorator
 *
 * Gives the logged-in user (from the JWT token) to a controller method.
 * Use it like this: myMethod(@CurrentUser() user: JwtPayload)
 * It works only on endpoints protected by JwtAuthGuard.
 */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from './jwt-auth.guard';

export const CurrentUser = createParamDecorator(
  (data: unknown, context: ExecutionContext): JwtPayload => {
    const request = context.switchToHttp().getRequest<{ user: JwtPayload }>();
    return request.user;
  },
);
