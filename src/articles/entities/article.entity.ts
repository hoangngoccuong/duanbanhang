import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('ARTICLES')
export class Article {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  title: string;

  @Column({ length: 500 })
  summary: string;

  @Column('text') // Đã đổi sang text từ clob vì sử dụng sqlite trong demo (cần dùng text)
  content: string;

  @Column({ length: 255, nullable: true })
  imageUrl: string;

  @Column({ length: 100 })
  category: string;

  @CreateDateColumn()
  createdAt: Date;
}
