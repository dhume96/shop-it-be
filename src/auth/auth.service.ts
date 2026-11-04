import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { Buffer } from 'node:buffer';
import { DatabaseService } from '../database/database.service.js';
import type { PublicUser } from '../users/users.service.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly jwtService: JwtService,
  ) {}

  async login(
    email: string,
    password: string,
  ): Promise<{
    accessToken: string;
    tokenType: 'Bearer';
    expiresIn: number;
    user: PublicUser;
  }> {
    if (Buffer.byteLength(password, 'utf8') > 72) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const user = await this.databaseService.user.findUnique({
      where: { email },
    });
    if (!user || !(await compare(password, user.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const expiresIn = 3600;
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email },
      { expiresIn },
    );
    const { password: _password, ...safeUser } = user;

    return { accessToken, tokenType: 'Bearer', expiresIn, user: safeUser };
  }
}
