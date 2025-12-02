import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiResponse } from '../interfaces/api-response.interface';

@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, ApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T>> {
    return next.handle().pipe(
      map(data => {
        // Si ya es una respuesta paginada
        if (data && data.data && data.pagination) {
          return {
            success: true,
            data: data.data,
            pagination: data.pagination,
          };
        }

        // Si es un array simple
        if (Array.isArray(data)) {
          return {
            success: true,
            data: data as any,
          };
        }

        // Si es un objeto simple
        if (typeof data === 'object' && data !== null) {
          // Si tiene propiedad message (como en delete operations)
          if (data.message) {
            return {
              success: true,
              message: data.message,
            };
          }
        }

        return {
          success: true,
          data,
        };
      }),
    );
  }
}
