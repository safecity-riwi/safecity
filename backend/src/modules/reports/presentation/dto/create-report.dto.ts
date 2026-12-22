import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  Length,
  IsUUID,
  IsNumber,
  Min,
  Max,
  ValidateIf,
} from 'class-validator';

function trim({ value }: { value: unknown }) {
  return typeof value === 'string' ? value.trim() : value;
}

export class CreateReportDto {
  @ApiProperty({
    minLength: 5,
    maxLength: 150,
    example: 'Hueco en la carrera 43',
  })
  @Transform(trim)
  @IsString()
  @Length(5, 150)
  title!: string;

  @ApiProperty({
    minLength: 10,
    maxLength: 2000,
    example:
      'Un hueco ocupa el carril derecho junto al parque de Barranquilla.',
  })
  @Transform(trim)
  @IsString()
  @Length(10, 2000)
  description!: string;

  @ApiProperty({ format: 'uuid' })
  @Transform(trim)
  @IsUUID()
  categoryId!: string;

  @ApiProperty({ minimum: -90, maximum: 90, example: 10.9639 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ minimum: -180, maximum: 180, example: -74.7964 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiPropertyOptional({
    minLength: 1,
    maxLength: 255,
    example: 'Frente al parque',
  })
  @ValidateIf((_object, value: unknown) => value !== undefined)
  @Transform(trim)
  @IsString()
  @Length(1, 255)
  addressReference?: string;
}

export class UpdateReportDto extends PartialType(CreateReportDto, {
  skipNullProperties: false,
}) {}
