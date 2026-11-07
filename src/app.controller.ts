import { ApiTags } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service.js';
import { DatabaseService } from './database/database.service.js';

@ApiTags('Health')
@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly databaseService: DatabaseService,
  ) {}

  @Get('health/database')
  async getDatabaseHealth(): Promise<{ status: 'ok'; database: string }> {
    return {
      status: 'ok',
      database: await this.databaseService.getCurrentDatabase(),
    };
  }
}
