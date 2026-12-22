import type { Role } from '../../domain/models/role.model.js';

export const ROLE_REPOSITORY = Symbol('ROLE_REPOSITORY');

export interface RoleRepository {
  findByCode(code: string): Promise<Role | null>;
}
