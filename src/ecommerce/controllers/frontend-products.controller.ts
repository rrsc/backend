import { Controller, Get, Param, Query, UseInterceptors } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { ResponseInterceptor } from '../../shared/interceptors/response.interceptor';
import { ProductsService } from '../services/products.service';
import { ProductListResponseDto, ProductResponseDto } from '../dto/frontend/product-response.dto';

@ApiTags('frontend-products')
@Controller('frontend/products')
@UseInterceptors(ResponseInterceptor)
export class FrontendProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener productos para frontend' })
  @ApiResponse({ type: ProductListResponseDto })
  async getProductsForFrontend(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 12,
    @Query('productType') productType?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
  ) {
    const result = await this.productsService.findAll({ 
      page, 
      limit, 
      productTypeId: productType,
      search, // CORREGIDO: Ahora el servicio acepta search
      sort    // CORREGIDO: Ahora el servicio acepta sort
    });

    // Transformar datos para frontend
    const transformedData = result.data.map(product => this.transformProductForFrontend(product));
    
    return {
      data: transformedData,
      pagination: {
        page: result.page,
        limit: result.limit, // CORREGIDO: Ahora result tiene limit
        total: result.total,
        totalPages: result.totalPages,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener producto detallado para frontend' })
  @ApiResponse({ type: ProductResponseDto })
  async getProductDetail(@Param('id') id: string) {
    const product = await this.productsService.findOne(id);
    return this.transformProductForFrontend(product);
  }

  private transformProductForFrontend(product: any): ProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: product.price,
      stock: product.stock,
      isActive: product.isActive,
      productType: {
        id: product.type.id,
        name: product.type.name,
        code: product.type.code,
      },
      details: product.details,
      images: this.extractImages(product.details),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }

  private extractImages(details: any): string[] {
    if (!details) return [];
    
    const images: string[] = [];
    
    // Extraer imágenes de portadas de libros
    if (details.covers) {
      details.covers.forEach((cover: any) => images.push(cover.imageUrl));
    }
    
    // Extraer imágenes de películas
    if (details.covers) {
      details.covers.forEach((cover: any) => images.push(cover.imageUrl));
    }
    
    // Extraer imágenes de música
    if (details.covers) {
      details.covers.forEach((cover: any) => images.push(cover.imageUrl));
    }

    return images;
  }
}
