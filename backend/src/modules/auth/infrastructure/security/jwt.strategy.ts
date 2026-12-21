import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { z } from 'zod';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import { ROLE_CODES } from '../../../../common/types/role.type.js';
import {
  USER_REPOSITORY,
  type UserRepository,
} from '../../../users/application/ports/user.repository.js';

const payloadSchema = z.object({ sub: z.string().uuid(), exp: z.number() });
const roleSchema = z.enum(ROLE_CODES);

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    @Inject(USER_REPOSITORY) private readonly users: UserRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow<string>('jwt.secret'),
      algorithms: ['HS256'],
      ignoreExpiration: false,
    });
  }

  async validate(payload: unknown): Promise<AuthenticatedUser> {
    const result = payloadSchema.safeParse(payload);
    if (!result.success) throw new UnauthorizedException();

    const user = await this.users.findById(result.data.sub);
    if (!user?.isActive || !user.role?.isActive)
      throw new UnauthorizedException();

    const role = roleSchema.safeParse(user.role.code);
    if (!role.success) throw new UnauthorizedException();

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: role.data,
    };
  }
}
