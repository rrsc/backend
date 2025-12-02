import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ReportsController } from './controllers/reports.controller';
import { PdfReportService } from './services/pdf-report.service';
import { EcommerceModule } from '../ecommerce/ecommerce.module';
import { SecurityModule } from '../security/security.module';
import { Sale } from '../ecommerce/entities/sale.entity';
import { Product } from '../ecommerce/entities/product.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Sale,
      Product,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { 
          expiresIn: configService.get('JWT_EXPIRES_IN', '1h') 
        },
      }),
      inject: [ConfigService],
    }),
    EcommerceModule,
    SecurityModule,
  ],
  controllers: [ReportsController],
  providers: [PdfReportService],
  exports: [PdfReportService],
})
export class ReportsModule {}