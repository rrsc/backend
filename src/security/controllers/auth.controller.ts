import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Req, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from '../services/auth.service';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';
import { JwtAuthGuard } from '../guards/jwt.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Iniciar sesión', 
    description: 'Autentica un usuario con credenciales y opcionalmente con doble factor' 
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'Login exitoso, retorna tokens de acceso' 
  // })
  // @ApiResponse({ 
  //   status: 401, 
  //   description: 'Credenciales inválidas o código 2FA incorrecto' 
  // })
  async login(@Body() loginDto: LoginDto, @Req() request: any) {
    //this.logger.log('Login endpoint called');
    //this.logger.log(`Login attempt for user: ${loginDto.username}`);
    
    // Obtener IP y User Agent del request real
    const ipAddress = request.ip || request.connection?.remoteAddress || 'unknown';
    const userAgent = request.headers['user-agent'] || 'unknown';

    //this.logger.log(`IP: ${ipAddress}, UserAgent: ${userAgent}`);
    
    try {
      const result = await this.authService.login(loginDto, ipAddress, userAgent);
      //this.logger.log('Login successful');
      return result;
    } catch (error) {
      //this.logger.error('Login failed:', error);
      throw error;
    }
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Refresh token', 
    description: 'Obtiene un nuevo access token usando el refresh token' 
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'Nuevo token generado exitosamente' 
  // })
  // @ApiResponse({ 
  //   status: 401, 
  //   description: 'Refresh token inválido o expirado' 
  // })
  async refreshToken(@Body() refreshTokenDto: RefreshTokenDto) {
    //this.logger.log('Refresh token endpoint called');
    return this.authService.refreshToken(refreshTokenDto);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Cerrar sesión', 
    description: 'Invalida la sesión actual del usuario' 
  })
  // @ApiResponse({ 
  //   status: 200, 
  //   description: 'Sesión cerrada exitosamente' 
  // })
  async logout(@Req() request: any) {
    //this.logger.log('Logout endpoint called');
    const user = request.user;
    // Implementar lógica de logout (marcar sesión como cerrada)
    return { message: 'Logged out successfully' };
  }

  @Post('2fa/generate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ 
    summary: 'Generar secreto 2FA', 
    description: 'Genera un nuevo secreto para autenticación de dos factores' 
  })
  async generateTwoFactor(@Req() request: any) {
    //this.logger.log('2FA generate endpoint called');
    const user = request.user;
    return this.authService.generateTwoFactorSecret(user);
  }
}
