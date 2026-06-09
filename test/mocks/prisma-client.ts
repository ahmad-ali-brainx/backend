/* eslint-disable @typescript-eslint/no-namespace -- mirrors generated Prisma namespace for tests */
/** Jest mock: real generated client uses `import.meta` (ESM) and breaks ts-jest CJS. */
export const Role = {
  INTERN: 'INTERN',
  ENGINEER: 'ENGINEER',
  ADMIN: 'ADMIN',
} as const;
export type Role = (typeof Role)[keyof typeof Role];

export class PrismaClient {
  $connect = jest.fn().mockResolvedValue(undefined);
  employee = {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  };
}

export namespace Prisma {
  export type EmployeeCreateInput = Record<string, unknown>;
  export type EmployeeUpdateInput = Record<string, unknown>;
}
