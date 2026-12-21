import type { User, UserWithPassword } from '../../domain/models/user.model.js';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

export interface CreateUserData {
  fullName: string;
  email: string;
  passwordHash: string;
  roleId: string;
}

export interface OperatorSummary {
  id: string;
  fullName: string;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;

  findByEmail(email: string): Promise<User | null>;

  findByEmailWithPassword(email: string): Promise<UserWithPassword | null>;

  create(data: CreateUserData): Promise<User>;

  findActiveOperators(): Promise<OperatorSummary[]>;
}
