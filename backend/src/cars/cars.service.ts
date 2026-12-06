/**
 * Cars Service
 *
 * The business logic for cars.
 * - create: cleans the plate and saves a new car in the database
 * - If the plate already exists, it returns 409 Conflict
 *
 * The other methods (findAll, findOne, update, remove) are not built yet.
 */
import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

// Greek letters that look like Latin letters on Greek plates
const GREEK_TO_LATIN: Record<string, string> = {
  Α: 'A', Β: 'B', Ε: 'E', Ζ: 'Z', Η: 'H', Ι: 'I', Κ: 'K',
  Μ: 'M', Ν: 'N', Ο: 'O', Ρ: 'P', Τ: 'T', Υ: 'Y', Χ: 'X',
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

  findAll() {
    return `This action returns all cars`;
  }

  findOne(id: number) {
    return `This action returns a #${id} car`;
  }

  update(id: number, updateCarDto: UpdateCarDto) {
    return `This action updates a #${id} car`;
  }

  remove(id: number) {
    return `This action removes a #${id} car`;
  }
}