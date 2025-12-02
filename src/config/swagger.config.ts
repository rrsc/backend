import { DocumentBuilder, SwaggerCustomOptions } from '@nestjs/swagger';

export const swaggerConfig = new DocumentBuilder()
  .setTitle('E-commerce & Inventory System')
  .setDescription('## API Documentation\n\nSistema completo de e-commerce e inventario con:\n- Autenticación JWT personalizada\n- Autorización con Casbin\n- Gestión de inventario\n- Sistema de ventas\n- Reportes en PDF\n- Parámetros configurables')
  .setVersion('1.0')
  .addBearerAuth(
    {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      name: 'JWT',
      description: 'Ingrese el token JWT',
      in: 'header',
    },
    'JWT-auth',
  )
  .addServer('http://172.20.10.4:3000', 'Entorno de Desarrollo')
  //.addServer('https://api.tudominio.com', 'Entorno de Producción')
  .build();

export const swaggerCustomOptions: SwaggerCustomOptions = {
  customSiteTitle: 'Documentación Back-End',
  swaggerOptions: {
    persistAuthorization: true,
    docExpansion: 'none',
    filter: true,
    showRequestDuration: true,
  },
  customCss: `
    .swagger-ui .topbar { display: none; }
    .swagger-ui .info { margin: 20px 0; }
  `,
};
