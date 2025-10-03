import type { ColumnType } from 'kysely';

export interface BookTbl {
  id: ColumnType<string, string, never>;
  categoryId: string;
  bookName: string;
  description: string;
  createdAt: ColumnType<string, Date | string, Date | string>;
  updatedAt: ColumnType<string | null, null, Date | string>;
}
