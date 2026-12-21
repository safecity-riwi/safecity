import type {
  UserRepository,
  OperatorSummary,
} from '../ports/user.repository.js';

export class ListActiveOperatorsUseCase {
  constructor(private readonly users: UserRepository) {}
  execute(): Promise<OperatorSummary[]> {
    return this.users.findActiveOperators();
  }
}
