import type { UserRepository } from '../../../users/application/ports/user.repository.js';

import type { PasswordHasher } from '../ports/password-hasher.port.js';

import type {
  TokenResponse,
  TokenService,
} from '../ports/token-service.port.js';

import { InvalidCredentialsError } from '../errors/invalid-credentials.error.js';

interface LoginInput {
  email: string;
  password: string;
}

export class LoginUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async execute(data: LoginInput): Promise<TokenResponse> {
    const email = data.email.trim().toLowerCase();

    const user = await this.userRepository.findByEmailWithPassword(email);

    if (!user || !user.isActive || !user.role.isActive) {
      throw new InvalidCredentialsError();
    }

    const isPasswordValid = await this.passwordHasher.verify(
      user.passwordHash,
      data.password,
    );

    if (!isPasswordValid) {
      throw new InvalidCredentialsError();
    }

    return this.tokenService.generate({
      sub: user.id,
      role: user.role.code,
    });
  }
}
