import { ApiProperty } from '@nestjs/swagger';
import {
  ROLE_CODES,
  type RoleCode,
} from '../../../../common/types/role.type.js';

export class UserProfileResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ example: 'Carlos Martinez' })
  fullName!: string;

  @ApiProperty({ format: 'email' })
  email!: string;

  @ApiProperty({ enum: ROLE_CODES })
  role!: RoleCode;
}
