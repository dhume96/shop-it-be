import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { hash } from 'bcryptjs';
import { Prisma, type User } from '../generated/prisma/client.js';
import { DatabaseService } from '../database/database.service.js';
import type { CreateUserDto } from './dto/create-user.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';

const publicUserSelect = {
  id: true,
  email: true,
  isAdmin: true,
  firstName: true,
  lastName: true,
  phoneNumber: true,
} satisfies Prisma.UserSelect;

export type PublicUser = Pick<User, 'id' | 'email' | 'isAdmin' | 'firstName' | 'lastName' | 'phoneNumber'>;

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async create(input: CreateUserDto): Promise<PublicUser> {
    const password = await hashPassword(input.password);
    try {
      return await this.databaseService.user.create({
        data: {
          email: input.email,
          password,
          firstName: input.firstName,
          lastName: input.lastName,
          phoneNumber: input.phoneNumber,
        },
        select: publicUserSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }
  }

  async findAllForUser(userId: string): Promise<PublicUser[]> {
    return this.databaseService.user.findMany({
      where: { id: userId },
      select: publicUserSelect,
    });
  }

  async findOneForUser(id: string, userId: string): Promise<PublicUser> {
    if (id !== userId) {
      throw new NotFoundException('User not found');
    }

    const user = await this.databaseService.user.findUnique({
      where: { id },
      select: publicUserSelect,
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async updateForUser(
    id: string,
    userId: string,
    input: UpdateUserDto,
  ): Promise<PublicUser> {
    if (id !== userId) {
      throw new NotFoundException('User not found');
    }

    const data: Prisma.UserUpdateInput = {};
    if (input.email !== undefined) {
      data.email = input.email;
    }
    if (input.password !== undefined) {
      data.password = await hashPassword(input.password);
    }
    if (input.firstName !== undefined) {
      data.firstName = input.firstName;
    }
    if (input.lastName !== undefined) {
      data.lastName = input.lastName;
    }
    if (input.phoneNumber !== undefined) {
      data.phoneNumber = input.phoneNumber;
    }
    if (Object.keys(input).length === 0) {
      throw new BadRequestException('At least one field is required');
    }

    try {
      return await this.databaseService.user.update({
        where: { id },
        data,
        select: publicUserSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('An account with this email already exists');
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('User not found');
      }
      throw error;
    }
  }

  async removeForUser(id: string, userId: string): Promise<PublicUser> {
    if (id !== userId) {
      throw new NotFoundException('User not found');
    }

    try {
      return await this.databaseService.user.delete({
        where: { id },
        select: publicUserSelect,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('User not found');
      }
      throw error;
    }
  }
}

async function hashPassword(password: string): Promise<string> {
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new BadRequestException('Password must be at most 72 bytes');
  }
  return hash(password, 12);
}
