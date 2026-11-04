import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Pool } from 'pg';

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;

  constructor(configService: ConfigService) {
    this.pool = new Pool({
      connectionString: configService.getOrThrow<string>('DATABASE_URL'),
    });
  }

  async getCurrentDatabase(): Promise<string> {
    const result = await this.pool.query('SELECT current_database() AS database');
    const databaseName: unknown = result.rows[0]?.database;
    if (typeof databaseName !== 'string') {
      throw new Error('The database did not return its name');
    }

    return databaseName;
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}
