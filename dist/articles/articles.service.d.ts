import { Repository } from 'typeorm';
import { Article } from './entities/article.entity';
import { ConfigService } from '@nestjs/config';
export declare class ArticlesService {
    private articlesRepository;
    private configService;
    private readonly logger;
    constructor(articlesRepository: Repository<Article>, configService: ConfigService);
    findAll(): Promise<Article[]>;
    findOne(id: number): Promise<Article>;
    create(data: any): Promise<Article>;
    autoGenerateArticle(topic: string): Promise<Article>;
}
