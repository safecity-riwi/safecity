import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import {
  USER_REPOSITORY,
  type UserRepository,
} from './application/ports/user.repository.js';
import { UsersController } from './presentation/controllers/users.controller.js';
import { ListActiveOperatorsUseCase } from './application/use-cases/list-active-operators.use-case.js';
import { ROLE_REPOSITORY } from './application/ports/role.repository.js';

import { RoleEntity } from './infrastructure/persistence/entities/role.entity.js';
import { UserEntity } from './infrastructure/persistence/entities/user.entity.js';

import { TypeOrmUserRepository } from './infrastructure/persistence/repositories/typeorm-user.repository.js';
import { TypeOrmRoleRepository } from './infrastructure/persistence/repositories/typeorm-role.repository.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, RoleEntity])],

  controllers: [UsersController],
  providers: [
    {
      provide: ListActiveOperatorsUseCase,
      useFactory: (users: UserRepository) =>
        new ListActiveOperatorsUseCase(users),
      inject: [USER_REPOSITORY],
    },
    {
      provide: USER_REPOSITORY,
      useClass: TypeOrmUserRepository,
    },
    {
      provide: ROLE_REPOSITORY,
      useClass: TypeOrmRoleRepository,
    },
  ],

  exports: [USER_REPOSITORY, ROLE_REPOSITORY],
})
export class UsersModule {}
