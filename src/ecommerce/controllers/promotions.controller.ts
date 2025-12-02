import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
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
  ApiBearerAuth 
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../security/guards/jwt.guard';
import { CasbinGuard } from '../../security/guards/casbin.guard';
import { PromotionService } from '../services/promotion.service';
import { CreatePromotionDto } from '../dto/create-promotion.dto';

@ApiTags('promotions')
@Controller('promotions')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class PromotionsController {
  constructor(private readonly promotionService: PromotionService) {}

  // @Post()
  // @HttpCode(HttpStatus.CREATED)
  // @ApiOperation({ summary: 'Crear nueva promoción' })
  // async create(@Body() createPromotionDto: CreatePromotionDto) {
  //   return this.promotionService.create(createPromotionDto);
  // }

  // @Get()
  // @ApiOperation({ summary: 'Obtener todas las promociones' })
  // async findAll(
  //   @Query('page') page: number = 1,
  //   @Query('limit') limit: number = 10,
  //   @Query('active') active?: boolean,
  // ) {
  //   return this.promotionService.findAll({ page, limit, active });
  // }

  // @Get('applicable')
  // @ApiOperation({ summary: 'Obtener promociones aplicables al carrito actual' })
  // async getApplicablePromotions(@Query('cartId') cartId: string) {
  //   const cart = await this.promotionService.getCart(cartId);
  //   return this.promotionService.getApplicablePromotions(cart);
  // }

  // @Get('calculate-discounts')
  // @ApiOperation({ summary: 'Calcular todos los descuentos aplicables' })
  // async calculateDiscounts(@Query('cartId') cartId: string) {
  //   const cart = await this.promotionService.getCart(cartId);
  //   return this.promotionService.calculateAllDiscounts(cart);
  // }

  // @Post(':id/activate')
  // @ApiOperation({ summary: 'Activar promoción' })
  // async activatePromotion(@Param('id') id: string) {
  //   return this.promotionService.activatePromotion(id);
  // }

  // @Post(':id/deactivate')
  // @ApiOperation({ summary: 'Desactivar promoción' })
  // async deactivatePromotion(@Param('id') id: string) {
  //   return this.promotionService.deactivatePromotion(id);
  // }
}
