import type { UserRepository } from '../../../users/application/ports/user.repository.js';
import type { RoleRepository } from '../../../users/application/ports/role.repository.js';

import { EmailAlreadyExistsError } from '../../../users/application/errors/email-already-exists.error.js';

import type { PasswordHasher } from '../ports/password-hasher.port.js';

interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

interface RegisterOutput {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export class RegisterUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly roleRepository: RoleRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async execute(data: RegisterInput): Promise<RegisterOutput> {
    const email = data.email.trim().toLowerCase();

    const existingUser = await this.userRepository.findByEmail(email);

    if (existingUser) {
      throw new EmailAlreadyExistsError();
    }

    const citizenRole = await this.roleRepository.findByCode('citizen');

    if (!citizenRole) {
      throw new Error('Citizen role is not available');
    }

    const passwordHash = await this.passwordHasher.hash(data.password);

    const user = await this.userRepository.create({
      fullName: data.fullName.trim(),
      email,
      passwordHash,
      roleId: citizenRole.id,
    });

    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role.code,
    };
  }
}
