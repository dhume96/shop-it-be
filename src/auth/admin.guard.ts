import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import type { AuthenticatedRequest } from './authenticated-user.js';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly databaseService: DatabaseService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = await this.databaseService.user.findUnique({
      where: { id: request.user.id },
      select: { isAdmin: true },
    });
    if (!user?.isAdmin) throw new ForbiddenException('Administrator access required');
    return true;
  }
}
