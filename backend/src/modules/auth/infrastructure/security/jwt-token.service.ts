import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

import type {
  TokenPayload,
  TokenResponse,
  TokenService,
} from '../../application/ports/token-service.port.js';

@Injectable()
export class JwtTokenService implements TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generate(payload: TokenPayload): Promise<TokenResponse> {
    const expiresIn = this.configService.getOrThrow<number>('jwt.expiresIn');

    const accessToken = await this.jwtService.signAsync(
      {
        sub: payload.sub,
        role: payload.role,
      },
      {
        expiresIn,
        algorithm: 'HS256',
      },
    );

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
    };
  }
}
