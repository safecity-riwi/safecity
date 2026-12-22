import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import type { AssignmentRequest } from '../../domain/models/report-assignment.model.js';
import { canChooseOperator } from '../../domain/policies/report-assignment.policy.js';
import { ReportAccessDeniedError } from '../errors/report.errors.js';
import type { ReportRepository } from '../ports/report.repository.js';

export class AssignReportUseCase {
  constructor(private readonly reports: ReportRepository) {}
  execute(id: string, user: AuthenticatedUser, body: AssignmentRequest) {
    const input = {
      ...body,
      operatorId: body.operatorId.toLowerCase(),
      expectedAssignmentId: body.expectedAssignmentId?.toLowerCase(),
    };
    if (!canChooseOperator(user.role, user.id, input))
      throw new ReportAccessDeniedError();
    return this.reports.assign(id, user, input);
  }
}
