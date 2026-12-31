import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes } from '@nestjs/swagger';
import { randomUUID } from 'node:crypto';
import { assertOwner, AuthGuard, AuthUser, CurrentUser } from '../auth/guards';
import { PrismaService } from '../prisma';
import { StorageService } from './storage';

// Trust the file's first bytes, not its name
function detectType(file: Buffer) {
  const hex = file.subarray(0, 12).toString('hex');
  if (hex.startsWith('ffd8ff')) return 'image/jpeg';
  if (hex.startsWith('89504e470d0a1a0a')) return 'image/png';
  if (hex.startsWith('52494646') && hex.slice(16) === '57454250')
    return 'image/webp';
  return null;
}

@Controller('products')
export class ImagesController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  @Post(':id/images')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 2 * 1024 * 1024, files: 1 },
    }),
  )
  async upload(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) productId: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { seller: true, _count: { select: { images: true } } },
    });
    if (!product || product.status === 'ARCHIVED') {
      throw new NotFoundException('Product not found');
    }
    assertOwner(user, product.seller.userId);

    const contentType = file && detectType(file.buffer);
    if (!file || !contentType) {
      throw new BadRequestException('Send a JPEG, PNG or WebP image');
    }
    if (product._count.images >= 5) {
      throw new BadRequestException('A product can have at most 5 images');
    }

    const key = `${productId}/${randomUUID()}`;
    await this.storage.put(key, file.buffer, contentType);
    return this.prisma.productImage.create({
      data: { productId, key, contentType },
    });
  }

  @Get('images/:imageId')
  async view(@Param('imageId', ParseUUIDPipe) imageId: string) {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, product: { status: { not: 'ARCHIVED' } } },
    });
    if (!image) throw new NotFoundException('Image not found');
    return new StreamableFile(await this.storage.get(image.key), {
      type: image.contentType,
    });
  }

  @Delete('images/:imageId')
  @HttpCode(204)
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('imageId', ParseUUIDPipe) imageId: string,
  ) {
    const image = await this.prisma.productImage.findUnique({
      where: { id: imageId },
      include: { product: { include: { seller: true } } },
    });
    if (!image) throw new NotFoundException('Image not found');
    assertOwner(user, image.product.seller.userId);
    await this.storage.remove(image.key);
    await this.prisma.productImage.delete({ where: { id: imageId } });
  }
}
