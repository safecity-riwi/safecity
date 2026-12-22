import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './infrastructure/security/jwt.strategy.js';

import { UsersModule } from '../users/users.module.js';

import {
  USER_REPOSITORY,
  type UserRepository,
} from '../users/application/ports/user.repository.js';

import {
  ROLE_REPOSITORY,
  type RoleRepository,
} from '../users/application/ports/role.repository.js';

import {
  PASSWORD_HASHER,
  type PasswordHasher,
} from './application/ports/password-hasher.port.js';

import {
  TOKEN_SERVICE,
  type TokenService,
} from './application/ports/token-service.port.js';

import { RegisterUseCase } from './application/use-cases/register.use-case.js';
import { LoginUseCase } from './application/use-cases/login.use-case.js';

import { Argon2PasswordHasher } from './infrastructure/security/argon2-password-hasher.js';
import { JwtTokenService } from './infrastructure/security/jwt-token.service.js';

import { AuthController } from './presentation/controllers/auth.controller.js';

@Module({
  imports: [
    UsersModule,
    PassportModule,

    JwtModule.registerAsync({
      imports: [ConfigModule],

      inject: [ConfigService],

      useFactory: (configService: ConfigService) => ({
        secret: configService.getOrThrow<string>('jwt.secret'),
      }),
    }),
  ],

  controllers: [AuthController],

  providers: [
    JwtStrategy,
    {
      provide: PASSWORD_HASHER,
      useClass: Argon2PasswordHasher,
    },

    {
      provide: TOKEN_SERVICE,
      useClass: JwtTokenService,
    },

    {
      provide: RegisterUseCase,

      useFactory: (
        userRepository: UserRepository,
        roleRepository: RoleRepository,
        passwordHasher: PasswordHasher,
      ) => new RegisterUseCase(userRepository, roleRepository, passwordHasher),

      inject: [USER_REPOSITORY, ROLE_REPOSITORY, PASSWORD_HASHER],
    },

    {
      provide: LoginUseCase,

      useFactory: (
        userRepository: UserRepository,
        passwordHasher: PasswordHasher,
        tokenService: TokenService,
      ) => new LoginUseCase(userRepository, passwordHasher, tokenService),

      inject: [USER_REPOSITORY, PASSWORD_HASHER, TOKEN_SERVICE],
    },
  ],
})
export class AuthModule {}
