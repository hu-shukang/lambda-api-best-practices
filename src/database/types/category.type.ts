import type { ColumnType } from 'kysely';

export interface CategoryTbl {
  id: ColumnType<string, string, never>;
  categoryName: string;
  createdAt: ColumnType<string, Date | string, Date | string>;
  updatedAt: ColumnType<string | null, null, Date | string>;
}
