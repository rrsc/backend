import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SecurityAudit } from '../entities/security-audit.entity';
import * as geoip from 'geoip-lite';

@Injectable()
export class SecurityAuditInterceptor implements NestInterceptor {
  constructor(
    @InjectRepository(SecurityAudit)
    private securityAuditRepository: Repository<SecurityAudit>,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    const auditLog = this.securityAuditRepository.create({
      userId: request.user?.id,
      action: this.getActionFromRequest(request),
      resource: request.route?.path,
      description: `${request.method} ${request.route?.path}`,
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
      geolocation: this.getGeolocation(request.ip),
      metadata: {
        method: request.method,
        url: request.url,
        params: request.params,
        query: request.query,
        body: this.sanitizeBody(request.body),
      },
    });

    return next.handle().pipe(
      tap(async () => {
        try {
          await this.securityAuditRepository.save(auditLog);
        } catch (error) {
          console.error('Error saving security audit log:', error);
        }
      }),
    );
  }

  private getActionFromRequest(request: any): string {
    const method = request.method;
    const path = request.route?.path;

    if (path.includes('auth/login')) return 'LOGIN';
    if (path.includes('auth/logout')) return 'LOGOUT';
    if (path.includes('shopping-cart')) return 'CART_UPDATE';
    if (path.includes('sales') && method === 'POST') return 'PURCHASE';
    
    return `${method}_${path.split('/')[1]?.toUpperCase()}` || 'UNKNOWN';
  }

  private getGeolocation(ip: string): any {
    const geo = geoip.lookup(ip);
    if (!geo) return null;

    return {
      country: geo.country,
      region: geo.region,
      city: geo.city,
      latitude: geo.ll[0],
      longitude: geo.ll[1],
    };
  }

  private sanitizeBody(body: any): any {
    const sanitized = { ...body };
    
    // Remover información sensible
    if (sanitized.password) delete sanitized.password;
    if (sanitized.creditCard) delete sanitized.creditCard;
    if (sanitized.cvv) delete sanitized.cvv;
    
    return sanitized;
  }
}