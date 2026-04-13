"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ArticlesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArticlesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const article_entity_1 = require("./entities/article.entity");
const config_1 = require("@nestjs/config");
const generative_ai_1 = require("@google/generative-ai");
let ArticlesService = ArticlesService_1 = class ArticlesService {
    constructor(articlesRepository, configService) {
        this.articlesRepository = articlesRepository;
        this.configService = configService;
        this.logger = new common_1.Logger(ArticlesService_1.name);
    }
    findAll() {
        return this.articlesRepository.find({
            order: { createdAt: 'DESC' },
        });
    }
    findOne(id) {
        return this.articlesRepository.findOneBy({ id });
    }
    async create(data) {
        const newArticle = this.articlesRepository.create(data);
        return this.articlesRepository.save(newArticle);
    }
    async autoGenerateArticle(topic) {
        const apiKey = this.configService.get('GEMINI_API_KEY');
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            throw new Error('Chưa cấu hình GEMINI_API_KEY trong file .env');
        }
        try {
            const genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
            const prompt = `Viết một bài báo chi tiết, chuyên nghiệp và sâu sắc chuẩn SEO về chủ đề: "${topic}".
      Văn phong tự nhiên, trình bày đẹp, phù hợp với phong cách trang báo uy tín.
      
      Yêu cầu cực kì quan trọng: Phản hồi trả về bắt buộc phải là một chuỗi văn bản ĐỊNH DẠNG JSON HỢP LỆ (Không Markdown \`\`\`json), chứa đúng cấu trúc sau:
      {
        "title": "Tiêu đề ấn tượng",
        "category": "Tự động phân loại (ví dụ: Công Nghệ, Giải Trí...)",
        "summary": "Đoạn tóm tắt thu hút, tối đa 3-4 câu",
        "content": "Nội dung bài viết sâu sắc, định dạng HTML đầy đủ. Hãy sử dụng các thẻ <h2>, <h3>, <p>, <ul>, <li> và <strong> để trình bày."
      }`;
            const result = await model.generateContent(prompt);
            const responseText = result.response.text();
            const cleanedJSON = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
            const generatedData = JSON.parse(cleanedJSON);
            return await this.create({
                title: generatedData.title,
                summary: generatedData.summary,
                content: generatedData.content,
                category: generatedData.category || 'Tự Động',
                imageUrl: `https://images.unsplash.com/photo-1518770660439-4636190af475?ixlib=rb-1.2.1&auto=format&fit=crop&w=1200&q=80`
            });
        }
        catch (error) {
            this.logger.error('Lỗi khi gọi Gemini API:', error);
            throw new Error('API Gemini bị lỗi hoặc hết hạn. Bài đăng không thể tạo lúc này.');
        }
    }
};
exports.ArticlesService = ArticlesService;
exports.ArticlesService = ArticlesService = ArticlesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(article_entity_1.Article)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        config_1.ConfigService])
], ArticlesService);
//# sourceMappingURL=articles.service.js.map