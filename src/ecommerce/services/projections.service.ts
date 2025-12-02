import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Sale } from '../entities/sale.entity';
import { Product } from '../entities/product.entity';
import { 
  SalesProjectionResponse, 
  InventoryProjectionResponse,
  ProductTrendsResponse,
  ProjectionItem,
  MonthlyData,
  InventoryProjectionItem,
  ProductTrendItem
} from '../interfaces/projections.interface';

@Injectable()
export class ProjectionsService {
  constructor(
    @InjectRepository(Sale)
    private saleRepository: Repository<Sale>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async getSalesProjection(months: number = 6): Promise<SalesProjectionResponse> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - months);

    // Obtener datos históricos
    const historicalSales = await this.saleRepository.find({
      where: {
        saleDate: Between(startDate, endDate),
        status: 'COMPLETED',
      },
      relations: ['items'],
    });

    // Agrupar por mes
    const monthlyData: { [key: string]: number } = {};
    
    historicalSales.forEach(sale => {
      const monthKey = `${sale.saleDate.getFullYear()}-${sale.saleDate.getMonth() + 1}`;
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = 0;
      }
      monthlyData[monthKey] += parseFloat(sale.finalAmount.toString());
    });

    // Calcular proyección usando promedio móvil
    const monthlyAmounts = Object.values(monthlyData);
    const averageMonthlySales = monthlyAmounts.length > 0 
      ? monthlyAmounts.reduce((sum, amount) => sum + amount, 0) / monthlyAmounts.length 
      : 0;

    // Generar proyección para los próximos meses
    const projection: ProjectionItem[] = []; // CORREGIDO: Especificar el tipo del array
    const lastDate = new Date();
    
    for (let i = 1; i <= months; i++) {
      const projectionDate = new Date(lastDate);
      projectionDate.setMonth(lastDate.getMonth() + i);
      
      const projectionItem: ProjectionItem = {
        month: projectionDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }),
        projectedSales: Math.round(averageMonthlySales * (1 + (i * 0.05))), // 5% de crecimiento mensual
        confidence: Math.max(0.7, 1 - (i * 0.1)), // Disminuye la confianza con el tiempo
      };
      
      projection.push(projectionItem);
    }

    const historicalData: MonthlyData[] = Object.entries(monthlyData).map(([month, amount]) => ({
      month,
      actualSales: amount,
    }));

    return {
      historicalData,
      projection,
      metrics: {
        averageMonthlySales: Math.round(averageMonthlySales),
        growthRate: '5%',
        confidenceThreshold: 0.7,
      },
    };
  }

  async getInventoryProjection(products: any[], days: number = 30): Promise<InventoryProjectionResponse> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Obtener ventas recientes para calcular tasa de venta
    const recentSales = await this.saleRepository.find({
      where: {
        saleDate: Between(startDate, endDate),
        status: 'COMPLETED',
      },
      relations: ['items'],
    });

    // Calcular tasa de venta por producto
    const productSales: { [key: string]: number } = {};
    
    recentSales.forEach(sale => {
      sale.items.forEach(item => {
        if (!productSales[item.productId]) {
          productSales[item.productId] = 0;
        }
        productSales[item.productId] += item.quantity;
      });
    });

    // Generar proyección de inventario
    const inventoryProjection: InventoryProjectionItem[] = products.map(product => {
      const dailySales = productSales[product.id] 
        ? productSales[product.id] / days 
        : 0;
      
      const daysUntilStockout = dailySales > 0 
        ? Math.floor(product.stock / dailySales)
        : Infinity;

      const reorderPoint = Math.ceil(dailySales * 15); // Punto de reorden: 15 días de stock
      const reorderQuantity = Math.ceil(dailySales * 30); // Cantidad a reordenar: 30 días de stock

      const inventoryItem: InventoryProjectionItem = {
        product: {
          id: product.id,
          name: product.name,
          type: product.type?.name,
        },
        currentStock: product.stock,
        dailySales: Math.round(dailySales * 100) / 100,
        daysUntilStockout: daysUntilStockout === Infinity ? 'N/A' : daysUntilStockout,
        status: this.getStockStatus(product.stock, dailySales),
        reorderPoint,
        reorderQuantity,
        recommendation: this.getReorderRecommendation(product.stock, reorderPoint, daysUntilStockout),
      };
      
      return inventoryItem;
    });

    return {
      projectionDate: new Date().toISOString(),
      projectionDays: days,
      products: inventoryProjection,
      summary: {
        totalProducts: products.length,
        lowStock: inventoryProjection.filter(p => p.status === 'LOW').length,
        outOfStock: inventoryProjection.filter(p => p.status === 'OUT').length,
        needReorder: inventoryProjection.filter(p => p.recommendation !== 'OK').length,
      },
    };
  }

  async getProductTrends(productType?: string): Promise<ProductTrendsResponse> {
    const endDate = new Date();
    const startDate = new Date();
    startDate.setMonth(startDate.getMonth() - 6);

    const query = this.saleRepository
      .createQueryBuilder('sale')
      .leftJoinAndSelect('sale.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .leftJoinAndSelect('product.type', 'type')
      .where('sale.saleDate BETWEEN :startDate AND :endDate', { startDate, endDate })
      .andWhere('sale.status = :status', { status: 'COMPLETED' });

    if (productType) {
      query.andWhere('type.code = :productType', { productType });
    }

    const sales = await query.getMany();

    // Agrupar por producto y mes
    const trends: { [key: string]: any } = {};
    
    sales.forEach(sale => {
      sale.items.forEach(item => {
        const productId = item.productId;
        const monthKey = `${sale.saleDate.getFullYear()}-${sale.saleDate.getMonth() + 1}`;
        
        if (!trends[productId]) {
          trends[productId] = {
            product: item.product,
            monthlySales: {},
            totalSold: 0,
            totalRevenue: 0,
          };
        }
        
        if (!trends[productId].monthlySales[monthKey]) {
          trends[productId].monthlySales[monthKey] = {
            quantity: 0,
            revenue: 0,
          };
        }
        
        trends[productId].monthlySales[monthKey].quantity += item.quantity;
        trends[productId].monthlySales[monthKey].revenue += item.subtotal;
        trends[productId].totalSold += item.quantity;
        trends[productId].totalRevenue += item.subtotal;
      });
    });

    // Calcular tendencias
    const trendAnalysis: ProductTrendItem[] = Object.values(trends).map((productData: any) => {
      const monthlyData = Object.entries(productData.monthlySales)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([_, data]: [string, any]) => data.quantity);

      // Calcular crecimiento (simple diferencia entre últimos 2 meses)
      const growth = monthlyData.length >= 2 
        ? ((monthlyData[monthlyData.length - 1] - monthlyData[monthlyData.length - 2]) / monthlyData[monthlyData.length - 2]) * 100
        : 0;

      // CORREGIDO: Asegurar que trend sea del tipo correcto
      let trend: 'UP' | 'DOWN' | 'STABLE';
      if (growth > 10) {
        trend = 'UP';
      } else if (growth < -10) {
        trend = 'DOWN';
      } else {
        trend = 'STABLE';
      }

      const trendItem: ProductTrendItem = {
        product: productData.product,
        totalSold: productData.totalSold,
        totalRevenue: productData.totalRevenue,
        monthlySales: productData.monthlySales,
        growthRate: Math.round(growth * 100) / 100,
        trend: trend, // CORREGIDO: Usar el tipo específico
        recommendation: this.getTrendRecommendation(growth, productData.totalSold),
      };
      
      return trendItem;
    });

    return {
      analysisPeriod: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
      trends: trendAnalysis.sort((a, b) => b.totalSold - a.totalSold),
    };
  }

  private getStockStatus(stock: number, dailySales: number): string {
    if (stock === 0) return 'OUT';
    if (dailySales === 0) return 'SURPLUS';
    
    const daysOfStock = stock / dailySales;
    if (daysOfStock <= 7) return 'LOW';
    if (daysOfStock <= 15) return 'MEDIUM';
    return 'HIGH';
  }

  private getReorderRecommendation(stock: number, reorderPoint: number, daysUntilStockout: number | string): string {
    if (stock === 0) return 'URGENT_REORDER';
    if (typeof daysUntilStockout === 'number' && daysUntilStockout <= 7) return 'IMMEDIATE_REORDER';
    if (stock <= reorderPoint) return 'SCHEDULE_REORDER';
    return 'OK';
  }

  private getTrendRecommendation(growth: number, totalSold: number): string {
    if (growth > 20 && totalSold > 50) return 'INCREASE_STOCK';
    if (growth < -20 && totalSold < 10) return 'DECREASE_STOCK';
    if (growth > 10) return 'MONITOR_CLOSELY';
    return 'MAINTAIN_CURRENT';
  }
}
