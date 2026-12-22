import { ApiProperty } from '@nestjs/swagger';
export class CategoryResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'pothole' }) code!: string;
  @ApiProperty({ example: 'Huecos' }) name!: string;
  @ApiProperty({ type: String, nullable: true }) description!: string | null;
  @ApiProperty({ example: true }) isActive!: boolean;
}
