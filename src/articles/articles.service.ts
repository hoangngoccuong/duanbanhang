import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Article } from './entities/article.entity';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class ArticlesService {
  private readonly logger = new Logger(ArticlesService.name);

  constructor(
    @InjectRepository(Article)
    private articlesRepository: Repository<Article>,
    private configService: ConfigService,
  ) { }

  findAll(): Promise<Article[]> {
    return this.articlesRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  findOne(id: number): Promise<Article> {
    return this.articlesRepository.findOneBy({ id });
  }

  async create(data: any): Promise<Article> {
    const newArticle = this.articlesRepository.create(data as Partial<Article>);
    return this.articlesRepository.save(newArticle);
  }

  async autoGenerateArticle(topic: string): Promise<Article> {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey || apiKey === 'your_gemini_api_key_here') {
      throw new Error('Chưa cấu hình GEMINI_API_KEY trong file .env');
    }

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: "gemma-3-1b-it" });

      const prompt = `Viết bài báo chuyên nghiệp về chủ đề: '${topic}'. Bạn ĐÓNG VAI LÀ NHÀ BÁO.

QUY TẮC NỘI DUNG MẠNH MẼ:
1. "Kim tự tháp ngược": Ghi thông tin quan trọng nhất vào ngay đoạn 1.
2. Tiêu đề (title): Dùng từ khóa "thôi miên" (Đột phá, Cảnh báo, Chính thức) ở đầu câu.
3. Chèn 3 hình ảnh minh hoạ vào giữa nội dung để bài viết sinh động. Dùng link: "https://picsum.photos/800/500?random=1" (Đổi số 1 thành 2, 3 cho các ảnh sau). Kèm chú thích (figcaption) đắt giá.

BẮT BUỘC VỀ ĐỊNH DẠNG:
1. Trả về DUY NHẤT 1 OBJECT JSON HỢP LỆ. Cần có thêm trường "imageUrl" chứa link ảnh đại diện (Thumbnail) tĩnh lấy mồi ở https://picsum.photos/1200/800?random=9.
2. Trường 'content' bắt buộc sử dụng mã HTML. CẤM SỬ DỤNG MARKDOWN (TUYỆT ĐỐI KHÔNG dùng dấu ** hay ##).
3. ĐỂ KHÔNG BỊ DÍNH CHỮ VÀO NHAU CỤC MỊCH, bạn phải bọc mỗi đoạn văn bằng một cặp thẻ <p> riêng biệt. Không nhét toàn bộ bài viết vào 1 thẻ <p> duy nhất!

Sử dụng CÁC THẺ HTML chuẩn Tailwind sau để hiển thị rõ ràng từng đoạn:
- Tiêu đề mục: <h2 class='text-xl font-bold mt-8 mb-4 text-blue-800 tracking-tight'>...</h2>
- Từng đoạn văn: <p class='mb-6 leading-relaxed text-gray-700 text-justify text-lg'>...đoạn 1...</p>
- Bôi đậm: <strong class='text-black font-semibold'>...</strong>
- Ảnh trong bài: <figure class='my-6'><img src='https://picsum.photos/800/500?random=1' class='w-full rounded-xl shadow-lg'/><figcaption class='text-sm text-center text-gray-500 italic mt-3'>Chú thích</figcaption></figure>
- Danh sách: <ul class='list-disc ml-5 mb-6 text-gray-700 space-y-2'><li>...</li></ul>

Cấu trúc JSON MẪU:
{"title": "Đột phá: Sự thật về...", "excerpt": "Tóm tắt...", "category": "Kinh tế", "imageUrl": "https://picsum.photos/1200/800?random=9", "content": "<h2 class='text-xl font-bold mt-8 mb-4 text-blue-800 tracking-tight'>Mục 1</h2><p class='mb-6 leading-relaxed text-gray-700 text-justify text-lg'>Đoạn văn số 1 tách biệt.</p><figure class='my-6'><img src='https://picsum.photos/800/500?random=1' class='w-full rounded-xl shadow-lg'/><figcaption class='text-sm text-center text-gray-500 italic mt-3'>Chú thích 1</figcaption></figure><p class='mb-6 leading-relaxed text-gray-700 text-justify text-lg'>Đoạn văn số 2 với <strong class='text-black font-semibold'>từ khóa</strong> bắt đầu ở đây.</p>"}
`;

      const result = await model.generateContent(prompt);
      console.log(result, 'result');
      const responseText = result.response.text();

      // Extract exactly the JSON object and sanitize literal newlines
      let cleanedJSON = responseText;
      const firstBrace = cleanedJSON.indexOf('{');
      const lastBrace = cleanedJSON.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        cleanedJSON = cleanedJSON.substring(firstBrace, lastBrace + 1);
      }
      cleanedJSON = cleanedJSON.replace(/\r?\n|\r/g, ' ').trim();

      let generatedData;
      try {
        generatedData = JSON.parse(cleanedJSON);
        // Quét dọn sạch sẽ rác markdown (```html) lỡ bị AI nhét vào TRONG trường text
        if (typeof generatedData.content === 'string') {
          generatedData.content = generatedData.content.replace(/```html/ig, '').replace(/```/g, '').trim();
        }
      } catch (e) {
        this.logger.warn('Dữ liệu AI trả về không phải JSON hợp lệ. Đang kích hoạt lưu rẽ nhánh dạng thô (Fallback mode).');
        const rawContent = responseText.replace(/```json/ig, '').replace(/```html/ig, '').replace(/```/g, '').trim();
        generatedData = {
          title: `Bản nháp tự động: ${topic.substring(0, 50)}...`,
          excerpt: `Đây là bản nháp thô từ AI do hệ thống không thể bóc tách JSON chuẩn...`,
          content: `<div class='p-5 bg-yellow-50 text-yellow-800 border-[1px] border-yellow-200 rounded-lg mb-6 shadow-sm'><strong class='font-bold'>⚠️ Cảnh báo cấu trúc:</strong> AI đã không tạo cấu trúc bài viết đúng chuẩn, dưới đây là nguyên bản dữ liệu AI phản hồi.</div>\n<div class='whitespace-pre-wrap leading-relaxed text-gray-700 text-lg'>${rawContent}</div>`,
          category: 'Tin thô cứng',
          imageUrl: `https://picsum.photos/1200/800?random=${Math.floor(Math.random() * 1000)}`
        };
      }

      // Save to database, cắt bớt chuỗi tối đa nếu AI sinh quá dài lố hạn mức Database
      return await this.create({
        title: (generatedData.title || `Bản nháp: ${topic}`).substring(0, 250),
        summary: (generatedData.summary || generatedData.excerpt || 'Không có tóm tắt').substring(0, 490),
        content: generatedData.content || '',
        category: (generatedData.category || 'Tự Động').substring(0, 90),
        imageUrl: (generatedData.imageUrl || `https://picsum.photos/1200/800?random=${Math.floor(Math.random() * 1000)}`).substring(0, 250)
      });

    } catch (error: any) {
      this.logger.error('Lỗi khi gọi Gemini API:', error);
      throw new Error(`API Gemini Lỗi: ${error.message || error}`);
    }
  }
}
