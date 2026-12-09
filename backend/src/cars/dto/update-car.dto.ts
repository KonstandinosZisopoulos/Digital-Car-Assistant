/**
 * Update Car DTO
 *
 * The data the user can send to update a car (PATCH /cars/:id).
 * It has the same rules as CreateCarDto, but every field is optional,
 * so the user sends only the fields they want to change.
 */
import { PartialType } from '@nestjs/swagger';
import { CreateCarDto } from './create-car.dto';

export class UpdateCarDto extends PartialType(CreateCarDto) {}
