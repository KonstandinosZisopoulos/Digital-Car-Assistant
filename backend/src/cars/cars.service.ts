/**
 * Cars Service
 *
 * The business logic for cars.
 * - create: cleans the plate and saves a new car (409 if the plate exists)
 * - findAll: returns all cars
 * - findOne: returns one car by id (404 if not found)
 * - update: changes only the fields that were sent (404 / 409)
 * - remove: deletes a car by id (404 if not found)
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

  async create(createCarDto: CreateCarDto) {
    const plate = this.normalizePlate(createCarDto.plate);

    try {
      return await this.prisma.car.create({
        data: {
          ...createCarDto,
          plate,
          kteoExpiry: createCarDto.kteoExpiry
            ? new Date(createCarDto.kteoExpiry)
            : undefined,
          insuranceExpiry: createCarDto.insuranceExpiry
            ? new Date(createCarDto.insuranceExpiry)
            : undefined,
        },
      });
    } catch (error) {
      // P2002 = unique rule broken (the plate already exists)
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A car with this plate already exists');
      }
      throw error;
    }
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

  // Returns all cars, oldest first
  findAll() {
    return this.prisma.car.findMany({ orderBy: { id: 'asc' } });
  }

  // Returns one car by id, or 404 if it does not exist
  async findOne(id: number) {
    const car = await this.prisma.car.findUnique({ where: { id } });

    if (!car) {
      throw new NotFoundException(`Car with id ${id} not found`);
    }

    return car;
  }

  // Updates only the fields that were sent. 404 if the car does not exist, 409 if the new plate is taken
  async update(id: number, updateCarDto: UpdateCarDto) {
    await this.findOne(id);

    try {
      return await this.prisma.car.update({
        where: { id },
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
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A car with this plate already exists');
      }
      throw error;
    }
  }

  // Deletes a car and returns it. 404 if the car does not exist
  async remove(id: number) {
    await this.findOne(id);

    return this.prisma.car.delete({ where: { id } });
  }
}
