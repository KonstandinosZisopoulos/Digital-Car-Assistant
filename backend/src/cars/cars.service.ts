/**
 * Cars Service
 *
 * The business logic for cars. Each user can have only one car,
 * and every method works only on the car of the logged-in user.
 * - create: saves the user's car (409 if they already have one or the plate exists)
 * - findMine: returns the user's car (404 if they have none)
 * - updateMine: changes only the fields that were sent (404 / 409)
 * - removeMine: deletes the user's car (404 if they have none)
 */
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

// Greek letters that look like Latin letters on Greek plates
const GREEK_TO_LATIN: Record<string, string> = {
  Α: 'A',
  Β: 'B',
  Ε: 'E',
  Ζ: 'Z',
  Η: 'H',
  Ι: 'I',
  Κ: 'K',
  Μ: 'M',
  Ν: 'N',
  Ο: 'O',
  Ρ: 'P',
  Τ: 'T',
  Υ: 'Y',
  Χ: 'X',
};

@Injectable()
export class CarsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, createCarDto: CreateCarDto) {
    const existingCar = await this.prisma.car.findUnique({
      where: { userId },
    });
    if (existingCar) {
      throw new ConflictException('You already have a car');
    }

    try {
      return await this.prisma.car.create({
        data: {
          ...createCarDto,
          plate: this.normalizePlate(createCarDto.plate),
          kteoExpiry: createCarDto.kteoExpiry
            ? new Date(createCarDto.kteoExpiry)
            : undefined,
          insuranceExpiry: createCarDto.insuranceExpiry
            ? new Date(createCarDto.insuranceExpiry)
            : undefined,
          userId,
        },
      });
    } catch (error) {
      this.throwIfPlateExists(error);
    }
  }

  async findMine(userId: number) {
    const car = await this.prisma.car.findUnique({ where: { userId } });

    if (!car) {
      throw new NotFoundException('You have not registered a car yet');
    }

    return car;
  }

  async updateMine(userId: number, updateCarDto: UpdateCarDto) {
    await this.findMine(userId);

    try {
      return await this.prisma.car.update({
        where: { userId },
        data: {
          ...updateCarDto,
          plate: updateCarDto.plate
            ? this.normalizePlate(updateCarDto.plate)
            : undefined,
          kteoExpiry: updateCarDto.kteoExpiry
            ? new Date(updateCarDto.kteoExpiry)
            : undefined,
          insuranceExpiry: updateCarDto.insuranceExpiry
            ? new Date(updateCarDto.insuranceExpiry)
            : undefined,
        },
      });
    } catch (error) {
      this.throwIfPlateExists(error);
    }
  }

  async removeMine(userId: number) {
    await this.findMine(userId);

    return this.prisma.car.delete({ where: { userId } });
  }

  // Makes all plate formats the same: "ικχ-1234" -> "IKX1234"
  private normalizePlate(plate: string): string {
    return plate
      .toUpperCase()
      .replace(/[\s-]/g, '')
      .split('')
      .map((char) => GREEK_TO_LATIN[char] ?? char)
      .join('');
  }

  // P2002 = unique rule broken (the plate belongs to another car)
  private throwIfPlateExists(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new ConflictException('A car with this plate already exists');
    }
    throw error;
  }
}
