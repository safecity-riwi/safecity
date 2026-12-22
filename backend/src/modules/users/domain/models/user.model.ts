import type { Role } from './role.model.js';

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  isActive: boolean;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}
