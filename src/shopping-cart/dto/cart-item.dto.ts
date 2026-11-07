import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsUUID, Max, Min } from 'class-validator';

export class AddCartItemDto {
  @IsUUID()
  @ApiProperty({ type: String })
  productId!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(10000)
  @ApiPropertyOptional({ type: Number })
  quantity?: number;
}

export class UpdateCartItemDto {
  @IsInt()
  @Min(1)
  @Max(10000)
  @ApiProperty({ type: Number })
  quantity!: number;
}
