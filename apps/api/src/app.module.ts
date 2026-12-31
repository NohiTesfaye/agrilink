import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { join } from 'node:path';
import { AuthModule } from './auth/auth.module';
import { CategoriesController } from './categories/categories.controller';
import { HealthController } from './health.controller';
import { PrismaModule } from './prisma';
import { ImagesController } from './products/images.controller';
import { ProductsController } from './products/products.controller';
import { StorageService } from './products/storage';
import { SellersController } from './sellers/sellers.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(__dirname, '../../../.env'),
    }),
    PrismaModule,
    AuthModule,
  ],
  controllers: [
    HealthController,
    SellersController,
    CategoriesController,
    ProductsController,
    ImagesController,
  ],
  providers: [StorageService],
})
export class AppModule {}
