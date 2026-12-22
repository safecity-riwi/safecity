import type { ReportStatus } from '../../reports/domain/types/report-status.type.js';

export interface Notification {
  id: string;
  reportId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
  readAt: Date | null;
}

export const notices: Record<
  Exclude<ReportStatus, 'pending'>,
  [string, string]
> = {
  in_review: [
    'Reporte en revisión',
    'Recibimos tu reporte y estamos revisándolo.',
  ],
  assigned: [
    'Funcionario asignado',
    'Un funcionario se encargará de tu reporte.',
  ],
  in_progress: [
    'Atención iniciada',
    'Comenzamos a atender el incidente que reportaste.',
  ],
  resolved: [
    'Reporte resuelto',
    'Tu reporte se marcó como resuelto. Puedes consultar la evidencia de solución.',
  ],
  rejected: [
    'Reporte rechazado',
    'Tu reporte fue rechazado. Consulta el motivo en el historial.',
  ],
  closed: ['Reporte cerrado', 'Se verificó la solución y se cerró tu reporte.'],
};
