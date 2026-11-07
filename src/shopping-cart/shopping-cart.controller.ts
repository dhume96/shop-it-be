import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../auth/authenticated-user.js';
import { AddCartItemDto, UpdateCartItemDto } from './dto/cart-item.dto.js';
import { ShoppingCartService } from './shopping-cart.service.js';

@ApiTags('Cart')
@Controller('cart')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ShoppingCartController {
  constructor(private readonly cart: ShoppingCartService) {}

  @Get()
  getCart(@Req() request: AuthenticatedRequest) {
    return this.cart.getCart(request.user.id);
  }

  @Post('items')
  addItem(@Req() request: AuthenticatedRequest, @Body() input: AddCartItemDto) {
    return this.cart.addItem(request.user.id, input);
  }

  @Patch('items/:productId')
  updateItem(@Req() request: AuthenticatedRequest, @Param('productId', ParseUUIDPipe) productId: string, @Body() input: UpdateCartItemDto) {
    return this.cart.updateItem(request.user.id, productId, input.quantity);
  }

  @Delete('items/:productId')
  removeItem(@Req() request: AuthenticatedRequest, @Param('productId', ParseUUIDPipe) productId: string) {
    return this.cart.removeItem(request.user.id, productId);
  }
}
