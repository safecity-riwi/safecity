import type { ReportPriority } from '../types/report-priority.type.js';
import type { ReportStatus } from '../types/report-status.type.js';

export function canSetPriority(status: ReportStatus) {
  return (
    status === 'in_review' || status === 'assigned' || status === 'in_progress'
  );
}

interface Suggestion {
  suggestedPriority: ReportPriority;
  suggestedArea: string;
}

const suggestions = new Map<string, Suggestion>([
  ['pothole', { suggestedPriority: 'high', suggestedArea: 'Obras Públicas' }],
  [
    'road_damage',
    { suggestedPriority: 'high', suggestedArea: 'Obras Públicas' },
  ],
  [
    'lighting',
    { suggestedPriority: 'medium', suggestedArea: 'Alumbrado Público' },
  ],
  ['waste', { suggestedPriority: 'medium', suggestedArea: 'Aseo' }],
  [
    'drainage',
    { suggestedPriority: 'high', suggestedArea: 'Saneamiento y Drenaje' },
  ],
  ['signage', { suggestedPriority: 'medium', suggestedArea: 'Movilidad' }],
]);

export function suggestPriority(
  categoryCode: string,
  current: ReportPriority,
): Suggestion {
  return (
    suggestions.get(categoryCode) ?? {
      suggestedPriority: current,
      suggestedArea: 'Revisión manual',
    }
  );
}
