/**
 * Cars Controller
 *
 * The endpoints for the car of the logged-in user.
 * All endpoints need a valid JWT token (JwtAuthGuard).
 * - POST   /cars     register my car
 * - GET    /cars/me  see my car
 * - PATCH  /cars/me  update my car
 * - DELETE /cars/me  delete my car
 */
import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { JwtPayload } from '../auth/jwt-auth.guard';
import { CarsService } from './cars.service';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @Post()
  create(@CurrentUser() user: JwtPayload, @Body() createCarDto: CreateCarDto) {
    return this.carsService.create(user.sub, createCarDto);
  }

  @Get('me')
  findMine(@CurrentUser() user: JwtPayload) {
    return this.carsService.findMine(user.sub);
  }

  @Patch('me')
  updateMine(
    @CurrentUser() user: JwtPayload,
    @Body() updateCarDto: UpdateCarDto,
  ) {
    return this.carsService.updateMine(user.sub, updateCarDto);
  }

  @Delete('me')
  removeMine(@CurrentUser() user: JwtPayload) {
    return this.carsService.removeMine(user.sub);
  }
}
