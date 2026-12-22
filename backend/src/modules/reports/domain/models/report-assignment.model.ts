export interface AssignmentRequest {
  operatorId: string;
  notes?: string;
  expectedAssignmentId?: string;
}

export interface ReportAssignment {
  id: string;
  reportId: string;
  operatorId: string;
  isActive: boolean;
  assignedAt: Date;
}
