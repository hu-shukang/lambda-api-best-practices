import z from 'zod';

export const SCHEMA = {
  common: {
    id: z.uuid().describe('ID'),
    createdAt: z.iso.datetime().describe('新增日期'),
    updatedAt: z.iso.datetime().describe('更新日期'),
    offset: z.coerce.number().nonnegative().default(0).describe('offset'),
    limit: z.coerce.number().nonnegative().default(10).describe('limit'),
    keywork: z.string().max(100).describe('キーワード'),
  },
  category: {
    categoryId: z.uuid().describe('ID'),
    categoryName: z.string().max(255).describe('分类名'),
  },
  book: {
    bookName: z.string().max(255).describe('书籍名称'),
    description: z.string().max(1000).describe('书籍简介'),
  },
};
