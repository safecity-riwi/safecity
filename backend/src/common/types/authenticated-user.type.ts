import type { RoleCode } from './role.type.js';

export interface AuthenticatedUser {
  id: string;
  fullName: string;
  email: string;
  role: RoleCode;
}
