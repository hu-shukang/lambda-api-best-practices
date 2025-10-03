import { type Kysely, sql } from 'kysely';

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function up(db: Kysely<any>): Promise<void> {
  // 创建分类表 (category_tbl)
  await db.schema
    .createTable('category_tbl')
    .addColumn('id', 'uuid', (col) => col.primaryKey())
    .addColumn('category_name', 'varchar(255)', (col) => col.notNull().unique())
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`NOW()`))
    .addColumn('updated_at', 'timestamptz')
    .execute();

  // 创建书籍表 (book_tbl)
  await db.schema
    .createTable('book_tbl')
    .addColumn('id', 'uuid', (col) => col.primaryKey())
    .addColumn('category_id', 'uuid', (col) => col.notNull().references('category_tbl.id').onDelete('cascade'))
    .addColumn('book_name', 'varchar(255)', (col) => col.notNull())
    .addColumn('description', 'text', (col) => col.notNull())
    .addColumn('created_at', 'timestamptz', (col) => col.notNull().defaultTo(sql`NOW()`))
    .addColumn('updated_at', 'timestamptz')
    .execute();

  // 为 book_tbl 的 category_id 创建索引
  await db.schema.createIndex('book_tbl_category_id_idx').on('book_tbl').column('category_id').execute();
}

// `any` is required here since migrations should be frozen in time. alternatively, keep a "snapshot" db interface.
export async function down(db: Kysely<any>): Promise<void> {
  // 删除索引
  await db.schema.dropIndex('book_tbl_category_id_idx').execute();

  // 先删除 book_tbl (因为有外键依赖)
  await db.schema.dropTable('book_tbl').execute();

  // 再删除 category_tbl
  await db.schema.dropTable('category_tbl').execute();
}
