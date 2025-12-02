import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  UseGuards,
  Query,
  HttpCode,
  HttpStatus 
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
import { SalesService } from '../services/sales.service';
import { CreateSaleDto } from '../dto/create-sale.dto';

@ApiTags('sales')
@Controller('sales')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de ventas', 
    description: 'Retorna una lista paginada de ventas' 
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
    name: 'customerId',
    required: false,
    type: String,
    description: 'Filtrar por cliente',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de ventas obtenida exitosamente' 
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('customerId') customerId?: string,
  ) {
    return this.salesService.findAll({ page, limit, customerId });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener venta por ID', 
    description: 'Retorna los detalles de una venta específica' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID de la venta',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Venta encontrada' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Venta no encontrada' 
  })
  async findOne(@Param('id') id: string) {
    return this.salesService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nueva venta', 
    description: 'Crea una nueva venta en el sistema' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Venta creada exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos o stock insuficiente' 
  })
  async create(@Body() createSaleDto: CreateSaleDto) {
    return this.salesService.create(createSaleDto);
  }

  @Get('reports/sales')
  @ApiOperation({ 
    summary: 'Reporte de ventas', 
    description: 'Genera un reporte de ventas por período' 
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
  async getSalesReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.salesService.getSalesReport(startDate, endDate);
  }
}
