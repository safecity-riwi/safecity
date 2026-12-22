import type { EntityManager } from 'typeorm';
import type { ReportStatusChanged } from '../../reports/application/events/report-status.events.js';
import { notices } from '../domain/notification.model.js';

// El evento se guarda como aviso antes del commit. Repetirlo no modifica la primera lectura.
export async function saveStatusNotification(
  manager: EntityManager,
  event: ReportStatusChanged,
  ownerId: string,
) {
  if (event.newStatus === 'pending') return;
  const [title, message] = notices[event.newStatus];
  await manager.query(
    `INSERT INTO notifications (history_id,user_id,report_id,title,message,created_at)
 VALUES ($1,$2,$3,$4,$5,clock_timestamp())
 ON CONFLICT (history_id) DO NOTHING`,
    [event.historyId, ownerId, event.reportId, title, message],
  );
}
