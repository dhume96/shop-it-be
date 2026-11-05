import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { DatabaseModule } from '../database/database.module.js';
import { ShoppingCartController } from './shopping-cart.controller.js';
import { ShoppingCartService } from './shopping-cart.service.js';

@Module({
  imports: [DatabaseModule, AuthModule],
  controllers: [ShoppingCartController],
  providers: [ShoppingCartService, JwtAuthGuard],
})
export class ShoppingCartModule {}
