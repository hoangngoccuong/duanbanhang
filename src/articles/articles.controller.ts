import { Controller, Get, Post, Param, Render, Body, Res } from '@nestjs/common';
import { ArticlesService } from './articles.service';

@Controller('articles')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  @Get()
  @Render('pages/index')
  async getHomepage() {
    const articles = await this.articlesService.findAll();
    return { articles, title: 'Trang chủ Tiêu Điểm' };
  }

  @Get('create')
  @Render('pages/create')
  getCreateForm() {
    return { title: 'Đăng Bài Viết Mới' };
  }

  @Post('create')
  async createArticle(@Body() body: any, @Res() res: any) {
    if (!body.imageUrl) {
        body.imageUrl = `https://images.unsplash.com/photo-1585829365295-ab7cd400c167?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80`;
    }
    await this.articlesService.create(body);
    return res.redirect('/articles');
  }

  @Get('admin/auto-generate')
  @Render('pages/auto-generate')
  getAutoGenerateForm() {
    return { title: 'Tự Động Sinh Bài (Gemini AI)', error: null, success: null };
  }

  @Post('admin/auto-generate')
  @Render('pages/auto-generate')
  async handleAutoGenerate(@Body('topic') topic: string) {
    if (!topic) {
        return { title: 'Tự Động Sinh Bài (Gemini AI)', error: 'Vui lòng nhập chủ đề!', success: null };
    }
    try {
        await this.articlesService.autoGenerateArticle(topic);
        return { title: 'Tự Động Sinh Bài (Gemini AI)', error: null, success: 'Bài báo đã được xuất bản tự động thành công!' };
    } catch (err: any) {
        return { title: 'Tự Động Sinh Bài (Gemini AI)', error: err.message, success: null };
    }
  }

  @Get(':id')
  @Render('pages/detail')
  async getArticleDetail(@Param('id') id: string) {
    const article = await this.articlesService.findOne(+id);
    return { article, title: article?.title || 'Not found' };
  }
}
