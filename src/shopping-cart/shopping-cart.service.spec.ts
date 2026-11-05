import { NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { ShoppingCartService } from './shopping-cart.service.js';

describe('ShoppingCartService', () => {
  const cart = { userId: 'user-1', items: [] };
  const transaction = {
    shoppingCart: { upsert: vi.fn().mockResolvedValue({}) },
    shoppingCartItem: { upsert: vi.fn().mockResolvedValue({}) },
  };
  const db = {
    shoppingCart: { findUnique: vi.fn().mockResolvedValue(cart) },
    shoppingCartItem: { updateMany: vi.fn(), deleteMany: vi.fn() },
    $transaction: vi.fn(async (fn: (tx: typeof transaction) => Promise<void>) => fn(transaction)),
  };
  const service = new ShoppingCartService(db as unknown as DatabaseService);

  beforeEach(() => vi.clearAllMocks());

  it('adds quantities atomically to the authenticated user’s cart', async () => {
    await expect(service.addItem('user-1', { productId: 'product-1', quantity: 2 })).resolves.toEqual(cart);
    expect(transaction.shoppingCart.upsert).toHaveBeenCalledWith({ where: { userId: 'user-1' }, create: { userId: 'user-1' }, update: {} });
    expect(transaction.shoppingCartItem.upsert).toHaveBeenCalledWith({
      where: { cartUserId_productId: { cartUserId: 'user-1', productId: 'product-1' } },
      create: { cartUserId: 'user-1', productId: 'product-1', quantity: 2 },
      update: { quantity: { increment: 2 } },
    });
  });

  it('scopes updates and removals to the owner and reports missing items', async () => {
    db.shoppingCartItem.updateMany.mockResolvedValue({ count: 1 });
    await service.updateItem('user-1', 'product-1', 3);
    expect(db.shoppingCartItem.updateMany).toHaveBeenCalledWith({ where: { cartUserId: 'user-1', productId: 'product-1' }, data: { quantity: 3 } });
    db.shoppingCartItem.deleteMany.mockResolvedValue({ count: 0 });
    await expect(service.removeItem('user-2', 'product-1')).rejects.toBeInstanceOf(NotFoundException);
    expect(db.shoppingCartItem.deleteMany).toHaveBeenCalledWith({ where: { cartUserId: 'user-2', productId: 'product-1' } });
  });
});
