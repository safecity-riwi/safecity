import { ApiProperty } from '@nestjs/swagger';

export class RegisterResponseDto {
  @ApiProperty({
    example: 'b5d79ebf-1b27-4d99-aad4-56f67c479514',
  })
  id!: string;

  @ApiProperty({
    example: 'Cesar Bega',
  })
  fullName!: string;

  @ApiProperty({
    example: 'cesarjvm@example.com',
  })
  email!: string;

  @ApiProperty({
    example: 'citizen',
  })
  role!: string;
}
