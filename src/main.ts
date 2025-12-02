import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import {
  SWAGGER_API_CURRENT_VERSION,
  SWAGGER_API_DESCRIPTION,
  SWAGGER_API_NAME,
  SWAGGER_API_ROOT,
} from './constants'

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Configuración de CORS
  app.enableCors({
    // origin: [
    //   'http://localhost:3000',
    //   'http://localhost:4200',
    //   'http://localhost:8080',
    //   'http://127.0.0.1:3000',
    //   'http://127.0.0.1:4200',
    //   'http://127.0.0.1:8080',
    //   // Agrega aquí otros dominios en producción
    // ],
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'X-Requested-With',
      'Accept',
      'Origin',
      'Access-Control-Allow-Headers',
      'Access-Control-Request-Method',
      'Access-Control-Request-Headers',
      'X-API-KEY',
    ],
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
    maxAge: 86400, // 24 horas
  });

  // Configuración de Swagger
  const config = new DocumentBuilder()
    .setTitle(SWAGGER_API_NAME)
    .setDescription(SWAGGER_API_DESCRIPTION)
    .setVersion(SWAGGER_API_CURRENT_VERSION)
    //.addServer(`http://172.20.10.4:${process.env.APP_PORT}/api/`)
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'JWT-auth', // This name here is important for matching up with @ApiBearerAuth() in your controller!
    )
    // .addTag('auth', 'Endpoints de autenticación')
    // .addTag('users', 'Gestión de usuarios')
    // .addTag('products', 'Gestión de productos')
    // .addTag('sales', 'Gestión de ventas')
    // .addTag('inventory', 'Gestión de inventario')
    // .addTag('reports', 'Generación de reportes')
    // .addTag('parameters', 'Gestión de parámetros del sistema')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(SWAGGER_API_ROOT, app, document, {
    //customSiteTitle: 'E-commerce API Docs',
    swaggerOptions: {
      persistAuthorization: true,
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
      defaultModelsExpandDepth: -1,
      showRequestDuration: true,
    },
  });

  // Global pipes
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  await app.listen(process.env.APP_PORT || 3000);
  //console.log(`Application running on: ${await app.getUrl()}`);
  //console.log(`Swagger documentation: ${await app.getUrl()}/api/docs`);
}

void bootstrap();
