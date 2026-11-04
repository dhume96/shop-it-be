import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { AuthenticatedRequest } from './authenticated-user.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization?.split(/\s+/) ?? [];
    if (
      authorization.length !== 2 ||
      authorization[0] !== 'Bearer' ||
      !authorization[1]
    ) {
      throw new UnauthorizedException('A bearer token is required');
    }

    try {
      const payload = await this.jwtService.verifyAsync<
        Record<string, unknown>
      >(authorization[1]);
      if (!isAuthenticatedUser(payload)) {
        throw new UnauthorizedException('Invalid bearer token');
      }
      request.user = { id: payload.sub, email: payload.email };
      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired bearer token');
    }
  }
}

function isAuthenticatedUser(
  payload: unknown,
): payload is { sub: string; email: string } {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('sub' in payload) ||
    !('email' in payload)
  ) {
    return false;
  }

  return typeof payload.sub === 'string' && typeof payload.email === 'string';
}
