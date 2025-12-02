import { Injectable, UnauthorizedException, BadRequestException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import * as otplib from 'otplib';
import { User } from '../entities/user.entity';
import { Session } from '../entities/session.entity';
import { LoginDto } from '../dto/login.dto';
import { RefreshTokenDto } from '../dto/refresh-token.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, password: string): Promise<User | null> {
    //this.logger.log(`Validating user: ${username}`);
    
    const user = await this.userRepository.findOne({
      where: { username, isActive: true },
      relations: ['person', 'userRoles', 'userRoles.role'],
    });

    if (!user) {
      this.logger.warn(`User not found or inactive: ${username}`);
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      this.logger.warn(`Invalid password for user: ${username}`);
      return null;
    }

    //this.logger.log(`User validated successfully: ${username}`);
    return user;
  }

  async login(loginDto: LoginDto, ipAddress: string, userAgent: string) {
    //this.logger.log(`Login attempt for: ${loginDto.username}`);
    
    const user = await this.validateUser(loginDto.username, loginDto.password);
    
    if (!user) {
      this.logger.warn(`Invalid credentials for: ${loginDto.username}`);
      throw new UnauthorizedException('Invalid credentials');
    }

    //this.logger.log(`User found: ${user.username}, 2FA enabled: ${user.isTwoFactorEnabled}`);

    if (user.isTwoFactorEnabled) {
      if (!loginDto.totp) {
        //this.logger.log(`2FA required for user: ${user.username}`);
        return { requiresTwoFactor: true };
      }
      
      if (!this.verifyTwoFactorToken(user.twoFactorSecret, loginDto.totp)) {
        this.logger.warn(`Invalid 2FA code for user: ${user.username}`);
        throw new UnauthorizedException('Invalid two-factor code');
      }
    }

    const tokens = await this.generateTokens(user);
    await this.createSession(user.id, tokens, ipAddress, userAgent);

    //this.logger.log(`Login successful for user: ${user.username}`);

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      user: {
        id: user.id,
        username: user.username,
        person: user.person,
        roles: user.userRoles.map(ur => ur.role.code),
      },
    };
  }

  async refreshToken(refreshTokenDto: RefreshTokenDto) {
    try {
      const payload = this.jwtService.verify(refreshTokenDto.refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET,
      });

      const session = await this.sessionRepository.findOne({
        where: { refreshToken: refreshTokenDto.refreshToken },
        relations: ['user', 'user.person', 'user.userRoles', 'user.userRoles.role'],
      });

      if (!session || session.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateTokens(session.user);
      session.token = tokens.accessToken;
      session.refreshToken = tokens.refreshToken;
      session.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      await this.sessionRepository.save(session);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private async generateTokens(user: User) {
    const payload = {
      username: user.username,
      sub: user.id,
      roles: user.userRoles.map(ur => ur.role.code),
    };

    // Versión más explícita para evitar problemas de tipos
    const accessToken = this.jwtService.sign(payload);

    // Para refresh token, asegurarnos de que expiresIn sea string
    const refreshTokenExpiresIn = process.env.JWT_REFRESH_EXPIRES_IN
      ? String(process.env.JWT_REFRESH_EXPIRES_IN)
      : '7d';

    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_SECRET,
      expiresIn: refreshTokenExpiresIn,
    } as any); // Usar 'as any' si es necesario para evitar problemas de tipos

    return {
      accessToken,
      refreshToken,
    };
  }

  private async createSession(userId: string, tokens: any, ipAddress: string, userAgent: string) {
    const session = this.sessionRepository.create({
      userId,
      token: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      ipAddress,
      userAgent,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    return this.sessionRepository.save(session);
  }

  private verifyTwoFactorToken(secret: string, token: string): boolean {
    return otplib.authenticator.verify({ token, secret });
  }

  async generateTwoFactorSecret(user: User) {
    const secret = otplib.authenticator.generateSecret();
    user.twoFactorSecret = secret;
    await this.userRepository.save(user);

    const otpauth = otplib.authenticator.keyuri(user.username, 'Ecommerce System', secret);

    return {
      secret,
      otpauth,
    };
  }
}
