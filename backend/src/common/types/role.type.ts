export const ROLE_CODES = ['citizen', 'operator', 'admin'] as const;
export type RoleCode = (typeof ROLE_CODES)[number];
