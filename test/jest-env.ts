/** Jest: Prisma + JWT */
process.env.DATABASE_URL =
  process.env.DATABASE_URL ||
  'postgresql://user:pass@127.0.0.1:5432/testdb?schema=public';
process.env.JWT_SECRET =
  process.env.JWT_SECRET || 'test-jwt-secret-for-jest-only';
