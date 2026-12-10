/**
 * Create Car DTO
 *
 * The data the user must send to register a new car (POST /cars).
 * Each field has rules. If a rule fails, the request is rejected
 * with 400 Bad Request before it reaches the controller.
 * The plate accepts only letters that exist on Greek plates.
 */
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { FuelType } from '../../generated/prisma/client';

// Only the letters used on Greek plates (in Greek or Latin), numbers, spaces and dashes
const GREEK_PLATE_CHARACTERS = /^[ΑΒΕΖΗΙΚΜΝΟΡΤΥΧABEZHIKMNOPTYX0-9\s-]+$/i;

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
  @Matches(GREEK_PLATE_CHARACTERS, {
    message:
      'plate can only contain the letters used on Greek plates (Α Β Ε Ζ Η Ι Κ Μ Ν Ο Ρ Τ Υ Χ), numbers, spaces and dashes',
  })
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
