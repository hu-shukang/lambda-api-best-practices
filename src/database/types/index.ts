import type { BookTbl } from './book.type';
import type { CategoryTbl } from './category.type';

export interface Database {
  book_tbl: BookTbl;
  category_tbl: CategoryTbl;
}
