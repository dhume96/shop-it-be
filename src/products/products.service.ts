import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, type Product } from '../generated/prisma/client.js';
import { DatabaseService } from '../database/database.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';

@Injectable()
export class ProductsService {
  constructor(private readonly databaseService: DatabaseService) {}

  findAll(): Promise<Product[]> {
    return this.databaseService.product.findMany({
      orderBy: { sku: 'asc' },
    });
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.databaseService.product.findUnique({
      where: { id },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product;
  }

  async create(input: CreateProductDto): Promise<Product> {
    try {
      return await this.databaseService.product.create({
        data: {
          sku: input.sku,
          title: input.title,
          price: input.price,
          description: input.description,
          imageUrl: input.imageUrl,
          size: input.size,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A product with this SKU already exists');
      }
      throw error;
    }
  }

  async update(id: string, input: UpdateProductDto): Promise<Product> {
    const data: Prisma.ProductUpdateInput = {};
    if (input.sku !== undefined) {
      data.sku = input.sku;
    }
    if (input.title !== undefined) {
      data.title = input.title;
    }
    if (input.price !== undefined) {
      data.price = input.price;
    }
    if (input.description !== undefined) {
      data.description = input.description;
    }
    if (input.imageUrl !== undefined) {
      data.imageUrl = input.imageUrl;
    }
    if (input.size !== undefined) {
      data.size = input.size;
    }
    if (Object.keys(data).length === 0) {
      throw new BadRequestException('At least one field is required');
    }

    try {
      return await this.databaseService.product.update({
        where: { id },
        data,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('A product with this SKU already exists');
      }
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Product not found');
      }
      throw error;
    }
  }

  async remove(id: string): Promise<Product> {
    try {
      return await this.databaseService.product.delete({ where: { id } });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Product not found');
      }
      throw error;
    }
  }
}
