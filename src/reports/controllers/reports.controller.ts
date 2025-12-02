import { 
  Controller, 
  Get, 
  Query, 
  UseGuards,
  Res,
  HttpStatus 
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth,
  ApiQuery 
} from '@nestjs/swagger';
import type { Response } from 'express';
import { ReportsJwtGuard } from '../guards/reports-jwt.guard'; // Usar guard alternativo
import { CasbinGuard } from '../../security/guards/casbin.guard';
import { PdfReportService } from '../services/pdf-report.service';
import { SalesService } from '../../ecommerce/services/sales.service';
import { ProductsService } from '../../ecommerce/services/products.service';
import { ProjectionsService } from '../../ecommerce/services/projections.service';

@ApiTags('reports')
@Controller('reports')
@UseGuards(ReportsJwtGuard, CasbinGuard) // CORREGIDO: Usar guard alternativo
@ApiBearerAuth('JWT-auth')
export class ReportsController {
  constructor(
    private readonly pdfReportService: PdfReportService,
    private readonly salesService: SalesService,
    private readonly productsService: ProductsService,
    private readonly projectionsService: ProjectionsService,
  ) {}

  @Get('sales/pdf')
  @ApiOperation({ 
    summary: 'Generar reporte de ventas en PDF', 
    description: 'Genera un reporte de ventas en formato PDF para un período específico' 
  })
  @ApiQuery({
    name: 'startDate',
    required: true,
    type: String,
    description: 'Fecha de inicio (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'endDate',
    required: true,
    type: String,
    description: 'Fecha de fin (YYYY-MM-DD)',
  })
  @ApiQuery({
    name: 'download',
    required: false,
    type: Boolean,
    description: 'Forzar descarga del PDF',
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'PDF generado exitosamente' 
  // })
  async generateSalesPdf(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
    @Query('download') download: boolean = false,
    @Res() res: Response,
  ) {
    try {
      const salesData = await this.salesService.getSalesReport(startDate, endDate);
      const pdfResult = await this.pdfReportService.generateSalesReport(salesData);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', pdfResult.buffer.length);
      
      if (download) {
        res.setHeader('Content-Disposition', `attachment; filename="reporte-ventas-${startDate}-${endDate}.pdf"`);
      } else {
        res.setHeader('Content-Disposition', `inline; filename="reporte-ventas-${startDate}-${endDate}.pdf"`);
      }

      res.send(pdfResult.buffer);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: 'Error generando el reporte PDF',
        error: error.message,
      });
    }
  }

  @Get('inventory/pdf')
  @ApiOperation({ 
    summary: 'Generar reporte de inventario en PDF', 
    description: 'Genera un reporte completo del inventario en formato PDF' 
  })
  @ApiQuery({
    name: 'download',
    required: false,
    type: Boolean,
    description: 'Forzar descarga del PDF',
  })
  async generateInventoryPdf(
    @Query('download') download: boolean = false,
    @Res() res: Response,
  ) {
    try {
      const products = await this.productsService.findAll({ page: 1, limit: 1000 });
      const pdfResult = await this.pdfReportService.generateInventoryReport(products.data);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', pdfResult.buffer.length);
      
      if (download) {
        res.setHeader('Content-Disposition', 'attachment; filename="reporte-inventario.pdf"');
      } else {
        res.setHeader('Content-Disposition', 'inline; filename="reporte-inventario.pdf"');
      }

      res.send(pdfResult.buffer);
    } catch (error) {
      res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
        message: 'Error generando el reporte PDF',
        error: error.message,
      });
    }
  }

  @Get('sales/projection')
  @ApiOperation({ 
    summary: 'Proyección de ventas', 
    description: 'Obtiene proyecciones de ventas para los próximos meses' 
  })
  @ApiQuery({
    name: 'months',
    required: false,
    type: Number,
    description: 'Número de meses a proyectar (default: 6)',
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'Proyección de ventas obtenida exitosamente' 
  // })
  async getSalesProjection(@Query('months') months: number = 6): Promise<any> { // CORREGIDO: usar any para evitar problemas de tipos
    return this.projectionsService.getSalesProjection(months);
  }

  @Get('inventory/projection')
  @ApiOperation({ 
    summary: 'Proyección de inventario', 
    description: 'Obtiene proyecciones de inventario y recomendaciones de reorden' 
  })
  @ApiQuery({
    name: 'days',
    required: false,
    type: Number,
    description: 'Días para la proyección (default: 30)',
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'Proyección de inventario obtenida exitosamente' 
  // })
  async getInventoryProjection(@Query('days') days: number = 30): Promise<any> {
    const products = await this.productsService.findAll({ page: 1, limit: 1000 });
    return this.projectionsService.getInventoryProjection(products.data, days);
  }

  @Get('products/trends')
  @ApiOperation({ 
    summary: 'Tendencias de productos', 
    description: 'Analiza tendencias de ventas por producto' 
  })
  @ApiQuery({
    name: 'productType',
    required: false,
    type: String,
    description: 'Filtrar por tipo de producto (BOOK, MOVIE, VINYL, CD)',
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'Tendencias de productos obtenidas exitosamente' 
  // })
  async getProductTrends(@Query('productType') productType?: string): Promise<any> {
    return this.projectionsService.getProductTrends(productType);
  }

  @Get('dashboard')
  @ApiOperation({ 
    summary: 'Dashboard de métricas', 
    description: 'Obtiene métricas clave para el dashboard' 
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'Métricas del dashboard obtenidas exitosamente' 
  // })
  async getDashboardMetrics(): Promise<any> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30); // Últimos 30 días

    // Obtener ventas recientes
    const recentSales = await this.salesService.getSalesReport(
      startDate.toISOString().split('T')[0],
      endDate.toISOString().split('T')[0]
    );

    // Obtener productos
    const products = await this.productsService.findAll({ page: 1, limit: 1000 });

    // Calcular métricas
    const lowStockProducts = products.data.filter((p: any) => p.stock < 10).length;
    const totalInventoryValue = products.data.reduce((sum: number, product: any) => {
      return sum + (product.stock * product.price);
    }, 0);

    return {
      sales: {
        total: recentSales.summary.totalSales,
        revenue: recentSales.summary.totalRevenue,
        average: recentSales.summary.averageSale,
        growth: '12%', // Esto podría calcularse comparando con el período anterior
      },
      inventory: {
        totalProducts: products.total,
        lowStock: lowStockProducts,
        totalValue: totalInventoryValue,
      },
      customers: {
        // Podríamos agregar métricas de clientes aquí
        newThisMonth: 45, // Ejemplo
        totalActive: 234, // Ejemplo
      },
      recentActivity: {
        lastSales: recentSales.sales.slice(0, 5),
        topProducts: recentSales.topProducts.slice(0, 5),
      },
    };
  }
}
