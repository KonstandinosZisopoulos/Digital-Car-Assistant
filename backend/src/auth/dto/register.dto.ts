/**
 * Register DTO
 *
 * The data the user must send to create an account (POST /auth/register).
 * - email: must be a valid email
 * - password: 8 to 72 characters
 */
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password: string;
}
