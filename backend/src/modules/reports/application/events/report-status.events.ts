import { EventEmitter } from 'node:events';
import type { ReportStatus } from '../../domain/types/report-status.type.js';

export interface ReportStatusChanged {
  historyId: string;
  reportId: string;
  previousStatus: ReportStatus;
  newStatus: ReportStatus;
}

export class ReportStatusEvents extends EventEmitter<{
  changed: [ReportStatusChanged];
}> {
  publish(event: ReportStatusChanged) {
    // Un consumidor no debe convertir una transacción confirmada en un error HTTP.
    try {
      this.emit('changed', event);
    } catch {
      console.error('Error al publicar cambio de estado', event.historyId);
    }
  }
}
