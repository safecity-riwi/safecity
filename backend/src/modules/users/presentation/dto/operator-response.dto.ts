import { ApiProperty } from '@nestjs/swagger';

export class OperatorResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Funcionario Demo' })
  fullName!: string;
}
