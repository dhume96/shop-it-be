import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { DatabaseService } from '../database/database.service.js';
import type { AddCartItemDto } from './dto/cart-item.dto.js';

@Injectable()
export class ShoppingCartService {
  constructor(private readonly database: DatabaseService) {}

  async getCart(userId: string) {
    const cart = await this.database.shoppingCart.findUnique({
      where: { userId },
      include: { items: { include: { product: true }, orderBy: { productId: 'asc' } } },
    });
    return cart ?? { userId, items: [] };
  }

  async addItem(userId: string, input: AddCartItemDto) {
    try {
      await this.database.$transaction(async (transaction) => {
        await transaction.shoppingCart.upsert({ where: { userId }, create: { userId }, update: {} });
        await transaction.shoppingCartItem.upsert({
          where: { cartUserId_productId: { cartUserId: userId, productId: input.productId } },
          create: { cartUserId: userId, productId: input.productId, quantity: input.quantity ?? 1 },
          update: { quantity: { increment: input.quantity ?? 1 } },
        });
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new NotFoundException('User or product not found');
      }
      throw error;
    }
    return this.getCart(userId);
  }

  async updateItem(userId: string, productId: string, quantity: number) {
    const result = await this.database.shoppingCartItem.updateMany({
      where: { cartUserId: userId, productId }, data: { quantity },
    });
    if (result.count === 0) throw new NotFoundException('Cart item not found');
    return this.getCart(userId);
  }

  async removeItem(userId: string, productId: string) {
    const result = await this.database.shoppingCartItem.deleteMany({
      where: { cartUserId: userId, productId },
    });
    if (result.count === 0) throw new NotFoundException('Cart item not found');
    return this.getCart(userId);
  }
}
