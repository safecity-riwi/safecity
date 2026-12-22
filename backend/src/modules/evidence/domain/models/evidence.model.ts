export const EVIDENCE_TYPES = ['initial', 'resolution'] as const;
export type EvidenceType = (typeof EVIDENCE_TYPES)[number];
export interface Evidence {
  id: string;
  reportId: string;
  uploadedById: string;
  storageKey: string;
  fileUrl: string;
  type: EvidenceType;
  mimeType: string;
  fileSizeBytes: number;
  createdAt: Date;
}
