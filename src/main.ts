import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { Counter } from 'prom-client';
import type { NextFunction, Request, Response } from 'express';

const requisicoesHttp = new Counter({
  name: 'http_requests_total',
  help: 'Total de requisicoes HTTP por rota e status',
  labelNames: ['method', 'route', 'status_code'],
});

const rotasMonitoradas = [
  'GET /',
  'GET /personagens/:id',
  'POST /auth/login',
  'POST /auth/registrar',
  'POST /personagens',
];

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors({
    origin: process.env.CORS_ORIGIN
      ? process.env.CORS_ORIGIN.split(',')
      : ['http://localhost:5173'],
  });

  app.use((requisicao: Request, resposta: Response, proximo: NextFunction) => {
    resposta.on('finish', () => {
      const rota = requisicao.route?.path;

      if (rota && rotasMonitoradas.includes(`${requisicao.method} ${rota}`)) {
        requisicoesHttp.inc({
          method: requisicao.method,
          route: rota,
          status_code: resposta.statusCode,
        });
      }
    });

    proximo();
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Http Quest: Em busca do 200 OK')
    .setDescription('API de Backend')
    .setVersion('1.0')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'JWT-auth',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const usarFila = process.env.RABBITMQ_URL ? true : false;

  if (usarFila) {
    app.connectMicroservice<MicroserviceOptions>({
      transport: Transport.RMQ,
      options: {
        urls: [process.env.RABBITMQ_URL ?? 'amqp://guest:guest@localhost:5672'],
        queue: 'send_email_eventos_queue',
        queueOptions: {
          durable: true,
        },
      },
    });
  }

  app.enableShutdownHooks();

  if (usarFila) {
    await app.startAllMicroservices();
  }

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
