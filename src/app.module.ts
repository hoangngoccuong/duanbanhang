import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticlesModule } from './articles/articles.module';
import { Article } from './articles/entities/article.entity';

import { AppController } from './app.controller';

import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Make .env accessible globally
    }),
    // Kết nối đến CSDL PostgreSQL như yêu cầu
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: '123456',
      database: 'postgres',
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: true, // Auto gen table trong dev, tắt khi lên product
    }),
    ArticlesModule,
  ],
  controllers: [AppController]
})
export class AppModule {}
