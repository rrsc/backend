import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Put, 
  Delete, 
  UseGuards,
  Query,
  HttpCode,
  HttpStatus,
  Patch 
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth,
  ApiQuery,
  ApiParam 
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../security/guards/jwt.guard';
import { CasbinGuard } from '../../security/guards/casbin.guard';
import { ProductsService } from '../services/products.service';
import { CreateProductDto } from '../dto/create-product.dto';

@ApiTags('products')
@Controller('products')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de productos', 
    description: 'Retorna una lista paginada de productos' 
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Número de página',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Límite de resultados por página',
    example: 10,
  })
  @ApiQuery({
    name: 'productTypeId',
    required: false,
    type: String,
    description: 'Filtrar por tipo de producto',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de productos obtenida exitosamente' 
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('productTypeId') productTypeId?: string,
  ) {
    return this.productsService.findAll({ page, limit, productTypeId });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener producto por ID', 
    description: 'Retorna los detalles de un producto específico' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del producto',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Producto encontrado' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Producto no encontrado' 
  })
  async findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Post()
  @ApiOperation({ 
    summary: 'Crear nuevo producto', 
    description: 'Crea un nuevo producto en el sistema' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Producto creado exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos' 
  })
  async create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Patch(':id/stock')
  @ApiOperation({ 
    summary: 'Actualizar stock', 
    description: 'Actualiza el stock de un producto' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del producto',
  })
  async updateStock(
    @Param('id') id: string,
    @Body() body: { quantity: number; reason: string; movementType?: 'IN' | 'OUT' | 'ADJUSTMENT' },
  ) {
    return this.productsService.updateStock(
      id, 
      body.quantity, 
      body.reason, 
      body.movementType
    );
  }

  @Get(':id/inventory-history')
  @ApiOperation({ 
    summary: 'Historial de inventario', 
    description: 'Obtiene el historial de movimientos de inventario de un producto' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del producto',
  })
  async getInventoryHistory(
    @Param('id') id: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.productsService.getInventoryHistory(id, { page, limit });
  }
}
