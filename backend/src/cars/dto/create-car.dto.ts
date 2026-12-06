/**
 * Create Car DTO
 *
 * The data the user must send to register a new car (POST /cars).
 * Each field has rules. If a rule fails, the request is rejected
 * with 400 Bad Request before it reaches the controller.
 */
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { FuelType } from '../../generated/prisma/client';

export class CreateCarDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  make: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  model: string;

  @IsInt()
  @Min(1950)
  @Max(new Date().getFullYear() + 1)
  year: number;

  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  plate: string;

  @IsEnum(FuelType)
  fuelType: FuelType;

  @IsInt()
  @Min(0)
  mileage: number;

  @IsOptional()
  @IsDateString()
  kteoExpiry?: string;

  @IsOptional()
  @IsDateString()
  insuranceExpiry?: string;
}