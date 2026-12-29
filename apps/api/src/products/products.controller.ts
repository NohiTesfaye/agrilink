import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { assertOwner, AuthGuard, AuthUser, CurrentUser } from '../auth/guards';
import { PrismaService } from '../prisma';
import { CreateProductDto, UpdateProductDto } from './dto';

@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('mine')
  mine(@CurrentUser() user: AuthUser) {
    return this.prisma.product.findMany({
      where: { seller: { userId: user.id } },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post()
  async create(@CurrentUser() user: AuthUser, @Body() dto: CreateProductDto) {
    const seller = await this.prisma.sellerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!seller) throw new ForbiddenException('Create a seller profile first');
    await this.checkCategory(dto.categoryId);
    return this.prisma.product.create({
      data: { ...dto, sellerId: seller.id },
    });
  }

  @Patch(':id')
  async update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateProductDto,
  ) {
    await this.findOwned(user, id);
    if (dto.categoryId) await this.checkCategory(dto.categoryId);
    return this.prisma.product.update({ where: { id }, data: dto });
  }

  @Delete(':id')
  @HttpCode(204)
  async archive(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.findOwned(user, id);
    await this.prisma.product.update({
      where: { id },
      data: { status: 'ARCHIVED' },
    });
  }

  private async findOwned(user: AuthUser, id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { seller: true },
    });
    if (!product || product.status === 'ARCHIVED') {
      throw new NotFoundException('Product not found');
    }
    assertOwner(user, product.seller.userId);
  }

  private async checkCategory(id: string) {
    const category = await this.prisma.category.findUnique({ where: { id } });
    if (!category?.parentId)
      throw new BadRequestException('Choose a subcategory');
  }
}
