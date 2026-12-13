import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  });
  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  console.log(`Backend UEDA corriendo en http://localhost:${port}`);
}
bootstrap();
