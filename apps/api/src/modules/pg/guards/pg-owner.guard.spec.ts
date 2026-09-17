import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { PgOwnerGuard } from './pg-owner.guard';
import { PrismaService } from '../../../prisma/prisma.service';
import { Role } from '@prisma/client';

describe('PgOwnerGuard', () => {
  const mockPrisma = { pG: { findUnique: jest.fn() } };
  let guard: PgOwnerGuard;

  beforeEach(() => {
    guard = new PgOwnerGuard(mockPrisma as unknown as PrismaService);
    jest.clearAllMocks();
  });

  function createContext(userId: string, pgId: string): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({
          user: { id: userId, role: Role.OWNER },
          params: { pgId },
        }),
      }),
    } as ExecutionContext;
  }

  it('allows owner to access own PG', async () => {
    mockPrisma.pG.findUnique.mockResolvedValue({ ownerId: 'owner-a' });
    await expect(guard.canActivate(createContext('owner-a', 'pg-1'))).resolves.toBe(true);
  });

  it('rejects owner accessing another owners PG', async () => {
    mockPrisma.pG.findUnique.mockResolvedValue({ ownerId: 'owner-b' });
    await expect(guard.canActivate(createContext('owner-a', 'pg-1'))).rejects.toThrow(ForbiddenException);
  });
});
