import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import type { RoleRepository } from '../../../application/ports/role.repository.js';
import type { Role } from '../../../domain/models/role.model.js';

import { RoleEntity } from '../entities/role.entity.js';

@Injectable()
export class TypeOrmRoleRepository implements RoleRepository {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly roleRepository: Repository<RoleEntity>,
  ) {}

  async findByCode(code: string): Promise<Role | null> {
    const role = await this.roleRepository.findOne({
      where: {
        code,
        isActive: true,
      },
    });

    if (!role) {
      return null;
    }

    return {
      id: role.id,
      code: role.code,
      name: role.name,
      description: role.description,
      isActive: role.isActive,
    };
  }
}
