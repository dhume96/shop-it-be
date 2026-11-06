import { ForbiddenException, type ExecutionContext } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { AdminGuard } from './admin.guard.js';
import { DatabaseService } from '../database/database.service.js';

function setup(isAdmin: boolean | null) {
  const findUnique = vi.fn().mockResolvedValue(isAdmin === null ? null : { isAdmin });
  const guard = new AdminGuard({ user: { findUnique } } as unknown as DatabaseService);
  const context = { switchToHttp: () => ({ getRequest: () => ({ user: { id: 'user-1' } }) }) } as unknown as ExecutionContext;
  return { guard, context, findUnique };
}

describe('AdminGuard', () => {
  it('allows an administrator using the current database role', async () => {
    const { guard, context, findUnique } = setup(true);
    await expect(guard.canActivate(context)).resolves.toBe(true);
    expect(findUnique).toHaveBeenCalledWith({ where: { id: 'user-1' }, select: { isAdmin: true } });
  });

  it.each([false, null])('rejects a non-admin or deleted user (%s)', async (role) => {
    const { guard, context } = setup(role);
    await expect(guard.canActivate(context)).rejects.toBeInstanceOf(ForbiddenException);
  });
});
