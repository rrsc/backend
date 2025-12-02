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
import { CustomersService } from '../services/customers.service';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { UpdateCustomerDto } from '../dto/update-customer.dto';

@ApiTags('customers')
@Controller('customers')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de clientes', 
    description: 'Retorna una lista paginada de clientes' 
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
    name: 'search',
    required: false,
    type: String,
    description: 'Buscar por nombre, email o identificación',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de clientes obtenida exitosamente' 
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.customersService.findAll({ page, limit, search });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener cliente por ID', 
    description: 'Retorna los detalles de un cliente específico' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del cliente',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Cliente encontrado' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Cliente no encontrado' 
  })
  async findOne(@Param('id') id: string) {
    return this.customersService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nuevo cliente', 
    description: 'Crea un nuevo cliente en el sistema' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Cliente creado exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Cliente con misma identificación o email ya existe' 
  })
  async create(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customersService.create(createCustomerDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar cliente', 
    description: 'Actualiza la información de un cliente existente' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del cliente a actualizar',
  })
  async update(
    @Param('id') id: string,
    @Body() updateCustomerDto: UpdateCustomerDto,
  ) {
    return this.customersService.update(id, updateCustomerDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar cliente', 
    description: 'Elimina un cliente del sistema' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del cliente a eliminar',
  })
  async remove(@Param('id') id: string) {
    return this.customersService.remove(id);
  }
}
