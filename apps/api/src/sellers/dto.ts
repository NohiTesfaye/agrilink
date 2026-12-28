import { ApiProperty, PartialType } from '@nestjs/swagger';
import { SellerType } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class CreateSellerDto {
  @ApiProperty({ example: 'Green Valley Farm' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  businessName!: string;

  @ApiProperty({ enum: SellerType })
  @IsEnum(SellerType)
  sellerType!: SellerType;

  @ApiProperty({ example: 'Oromia' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  region!: string;
}

export class UpdateSellerDto extends PartialType(CreateSellerDto, {
  skipNullProperties: false,
}) {}
