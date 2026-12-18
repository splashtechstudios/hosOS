import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.enableCors({
    origin: [
      'https://osiekaresort.com.ng',
      'https://www.osiekaresort.com.ng',
      'http://localhost:3000',
      'http://localhost:3001',
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i,
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  
  const port = process.env.PORT || 4000;
  await app.listen(port);
  console.log(`HosOS Core API listening on http://localhost:${port}/api`);
}
bootstrap();
