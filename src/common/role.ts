/** Mirrors Prisma `Role` enum values — keeps DTOs free of generated client imports (Jest-safe). */
export const ROLES = ['INTERN', 'ENGINEER', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];
