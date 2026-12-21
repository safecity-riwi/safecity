import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { EmailAlreadyExistsError } from '../../../application/errors/email-already-exists.error.js';
import type {
  CreateUserData,
  OperatorSummary,
  UserRepository,
} from '../../../application/ports/user.repository.js';

import type {
  User,
  UserWithPassword,
} from '../../../domain/models/user.model.js';

import { UserEntity } from '../entities/user.entity.js';

@Injectable()
export class TypeOrmUserRepository implements UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { role: true },
    });

    if (!user) {
      return null;
    }

    return this.toDomain(user);
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: {
        email: email.trim().toLowerCase(),
      },
      relations: { role: true },
    });

    if (!user) {
      return null;
    }

    return this.toDomain(user);
  }

  async findByEmailWithPassword(
    email: string,
  ): Promise<UserWithPassword | null> {
    const user = await this.userRepository
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .innerJoinAndSelect('user.role', 'role')
      .where('user.email = :email', {
        email: email.trim().toLowerCase(),
      })
      .getOne();

    if (!user) {
      return null;
    }

    return {
      ...this.toDomain(user),
      passwordHash: user.passwordHash,
    };
  }

  async create(data: CreateUserData): Promise<User> {
    const user = this.userRepository.create({
      fullName: data.fullName.trim(),
      email: data.email.trim().toLowerCase(),
      passwordHash: data.passwordHash,
      roleId: data.roleId,
    });

    try {
      const savedUser = await this.userRepository.save(user);

      const createdUser = await this.findById(savedUser.id);

      if (!createdUser) {
        throw new Error('Created user could not be retrieved');
      }

      return createdUser;
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const databaseError = error.driverError as {
          code?: string;
          constraint?: string;
        };

        if (
          databaseError.code === '23505' &&
          databaseError.constraint === 'uq_users_email_active'
        ) {
          throw new EmailAlreadyExistsError();
        }
      }

      throw error;
    }
  }
  async findActiveOperators(): Promise<OperatorSummary[]> {
    const operators = await this.userRepository.find({
      where: {
        isActive: true,
        role: {
          code: 'operator',
          isActive: true,
        },
      },
      select: {
        id: true,
        fullName: true,
      },
      order: {
        fullName: 'ASC',
      },
    });

    return operators.map((operator) => ({
      id: operator.id,
      fullName: operator.fullName,
    }));
  }

  private toDomain(user: UserEntity): User {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      role: {
        id: user.role.id,
        code: user.role.code,
        name: user.role.name,
        description: user.role.description,
        isActive: user.role.isActive,
      },
    };
  }
}
