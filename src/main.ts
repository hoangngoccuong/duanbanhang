import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Cấu hình thư mục Public cho file tĩnh (CSS, Image)
  app.useStaticAssets(join(__dirname, '..', 'public'));
  
  // Cấu hình View Engine là EJS với Layouts
  app.setBaseViewsDir(join(__dirname, '..', 'views'));
  app.setViewEngine('ejs');
  app.use(require('express-ejs-layouts'));
  app.set('layout', 'layouts/main');

  await app.listen(3000);
  console.log('Application is running on: http://localhost:3000');
}
bootstrap();
