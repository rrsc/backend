export interface ProjectionItem {
  month: string;
  projectedSales: number;
  confidence: number;
}

export interface MonthlyData {
  month: string;
  actualSales: number;
}

export interface SalesProjectionResponse {
  historicalData: MonthlyData[];
  projection: ProjectionItem[];
  metrics: {
    averageMonthlySales: number;
    growthRate: string;
    confidenceThreshold: number;
  };
}

export interface InventoryProjectionItem {
  product: {
    id: string;
    name: string;
    type?: string;
  };
  currentStock: number;
  dailySales: number;
  daysUntilStockout: number | string;
  status: string;
  reorderPoint: number;
  reorderQuantity: number;
  recommendation: string;
}

export interface InventoryProjectionResponse {
  projectionDate: string;
  projectionDays: number;
  products: InventoryProjectionItem[];
  summary: {
    totalProducts: number;
    lowStock: number;
    outOfStock: number;
    needReorder: number;
  };
}

export interface ProductTrendItem {
  product: any;
  totalSold: number;
  totalRevenue: number;
  monthlySales: { [key: string]: { quantity: number; revenue: number } };
  growthRate: number;
  trend: 'UP' | 'DOWN' | 'STABLE';
  recommendation: string;
}

export interface ProductTrendsResponse {
  analysisPeriod: {
    startDate: string;
    endDate: string;
  };
  trends: ProductTrendItem[];
}
