import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class DatabaseService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  constructor(configService: ConfigService) {
    super({
      adapter: new PrismaPg({
        connectionString: configService.getOrThrow<string>('DATABASE_URL'),
      }),
    });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async getCurrentDatabase(): Promise<string> {
    const result = await this.$queryRaw<{ database: string }[]>`
      SELECT current_database() AS database
    `;
    const databaseName = result[0]?.database;
    if (typeof databaseName !== 'string') {
      throw new Error('The database did not return its name');
    }

    return databaseName;
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
