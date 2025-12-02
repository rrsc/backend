import { 
  Controller, 
  Get, 
  Post, 
  Put, 
  Delete, 
  Body, 
  Param, 
  UseGuards,
  HttpCode,
  HttpStatus,
  Req 
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth 
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../security/guards/jwt.guard';
import { ShoppingCartService } from '../services/shopping-cart.service';

@ApiTags('shopping-cart')
@Controller('shopping-cart')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class ShoppingCartController {
  constructor(private readonly shoppingCartService: ShoppingCartService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener carrito de compras del usuario' })
  async getCart(@Req() req: any) {
    const customerId = req.user.id; // Asumiendo que el usuario autenticado es el customer
    return this.shoppingCartService.getOrCreateCart(customerId);
  }

  @Post('items')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Agregar item al carrito' })
  async addItemToCart(
    @Req() req: any,
    @Body() body: { productId: string; quantity: number },
  ) {
    const customerId = req.user.id;
    return this.shoppingCartService.addItemToCart(
      customerId,
      body.productId,
      body.quantity,
    );
  }

  @Put('items/:productId')
  @ApiOperation({ summary: 'Actualizar cantidad de item en el carrito' })
  async updateCartItem(
    @Req() req: any,
    @Param('productId') productId: string,
    @Body() body: { quantity: number },
  ) {
    const customerId = req.user.id;
    return this.shoppingCartService.updateCartItem(
      customerId,
      productId,
      body.quantity,
    );
  }

  @Delete('items/:productId')
  @ApiOperation({ summary: 'Eliminar item del carrito' })
  async removeItemFromCart(
    @Req() req: any,
    @Param('productId') productId: string,
  ) {
    const customerId = req.user.id;
    return this.shoppingCartService.removeItemFromCart(customerId, productId);
  }

  @Delete()
  @ApiOperation({ summary: 'Vaciar carrito' })
  async clearCart(@Req() req: any) {
    const customerId = req.user.id;
    await this.shoppingCartService.clearCart(customerId);
    return { message: 'Cart cleared successfully' };
  }

  @Post('checkout')
  @ApiOperation({ summary: 'Convertir carrito en venta' })
  async checkout(@Req() req: any) {
    const customerId = req.user.id;
    return this.shoppingCartService.convertCartToSale(customerId);
  }
}
