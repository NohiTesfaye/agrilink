import {
  Body,
  ConflictException,
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { Prisma } from '@prisma/client';
import { AuthGuard, AuthUser, CurrentUser } from '../auth/guards';
import { PrismaService } from '../prisma';
import { CreateSellerDto, UpdateSellerDto } from './dto';

const publicFields = {
  id: true,
  businessName: true,
  sellerType: true,
  region: true,
  verificationStatus: true,
};

@Controller('sellers')
export class SellersController {
  constructor(private readonly prisma: PrismaService) {}

  @Post('profile')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async create(@CurrentUser() user: AuthUser, @Body() dto: CreateSellerDto) {
    try {
      return await this.prisma.sellerProfile.create({
        data: { ...dto, userId: user.id },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('You already have a seller profile');
      }
      throw error;
    }
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async mine(@CurrentUser() user: AuthUser) {
    const profile = await this.prisma.sellerProfile.findUnique({
      where: { userId: user.id },
    });
    if (!profile) throw new NotFoundException('Seller profile not found');
    return profile;
  }

  @Patch('me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async update(@CurrentUser() user: AuthUser, @Body() dto: UpdateSellerDto) {
    await this.mine(user);
    return this.prisma.sellerProfile.update({
      where: { userId: user.id },
      data: dto,
    });
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const profile = await this.prisma.sellerProfile.findUnique({
      where: { id },
      select: publicFields,
    });
    if (!profile) throw new NotFoundException('Seller profile not found');
    return profile;
  }
}
