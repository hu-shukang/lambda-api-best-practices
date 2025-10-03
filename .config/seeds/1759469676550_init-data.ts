import type { Kysely } from 'kysely';

// replace `any` with your database interface.
export async function seed(db: Kysely<any>): Promise<void> {
  // 清空现有数据（按外键依赖顺序）
  console.log('🗑️  清空现有数据...');
  await db.deleteFrom('book_tbl').execute();
  await db.deleteFrom('category_tbl').execute();
  console.log('✅ 数据表已清空\n');

  // 插入分类数据
  const categories = await db
    .insertInto('category_tbl')
    .values([
      {
        id: '550e8400-e29b-41d4-a716-446655440001',
        category_name: '编程语言',
        created_at: new Date(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440002',
        category_name: '系统架构',
        created_at: new Date(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440003',
        category_name: '数据库',
        created_at: new Date(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440004',
        category_name: '云计算',
        created_at: new Date(),
      },
      {
        id: '550e8400-e29b-41d4-a716-446655440005',
        category_name: '人工智能',
        created_at: new Date(),
      },
    ])
    .returningAll()
    .execute();

  console.log(`✅ 已插入 ${categories.length} 个分类`);

  // 插入书籍数据
  const books = await db
    .insertInto('book_tbl')
    .values([
      // 编程语言类
      {
        id: '18541348-4f1d-4a6c-a0c3-c01e5c03f16c',
        category_id: '550e8400-e29b-41d4-a716-446655440001',
        book_name: 'TypeScript 高级编程',
        description: '深入学习 TypeScript 类型系统、泛型、装饰器等高级特性',
        created_at: new Date(),
      },
      {
        id: 'ba4db61e-661c-4007-ae96-8978cd2329b8',
        category_id: '550e8400-e29b-41d4-a716-446655440001',
        book_name: 'JavaScript 权威指南（第7版）',
        description: 'JavaScript 核心语言和浏览器 API 的完整参考',
        created_at: new Date(),
      },
      {
        id: '7034062e-62b3-4cda-a238-554cdeba1907',
        category_id: '550e8400-e29b-41d4-a716-446655440001',
        book_name: 'Python 编程：从入门到实践',
        description: '适合初学者的 Python 编程教程，包含项目实战',
        created_at: new Date(),
      },

      // 系统架构类
      {
        id: '880f76e7-2b2c-45bd-89a4-0faac01a83a7',
        category_id: '550e8400-e29b-41d4-a716-446655440002',
        book_name: '设计数据密集型应用',
        description: '分布式系统、数据存储和处理的深入探讨',
        created_at: new Date(),
      },
      {
        id: 'c2409259-2bc7-4640-8a35-64576bd7ba27',
        category_id: '550e8400-e29b-41d4-a716-446655440002',
        book_name: '微服务架构设计模式',
        description: '微服务拆分、通信、数据一致性等核心问题的解决方案',
        created_at: new Date(),
      },
      {
        id: '88b63b93-1f5b-4cdb-ac29-4932f6dff175',
        category_id: '550e8400-e29b-41d4-a716-446655440002',
        book_name: '领域驱动设计',
        description: 'DDD 核心概念和实践，构建复杂业务系统的最佳实践',
        created_at: new Date(),
      },

      // 数据库类
      {
        id: '00d707ae-0e35-4c75-ae4e-ea9153286ef3',
        category_id: '550e8400-e29b-41d4-a716-446655440003',
        book_name: 'PostgreSQL 实战',
        description: 'PostgreSQL 性能优化、高可用和最佳实践',
        created_at: new Date(),
      },
      {
        id: '0178634a-16a1-4b34-9386-f092011b05cf',
        category_id: '550e8400-e29b-41d4-a716-446655440003',
        book_name: 'Redis 设计与实现',
        description: '深入理解 Redis 内部机制和数据结构',
        created_at: new Date(),
      },

      // 云计算类
      {
        id: '75e0cfd4-bd7c-487e-98f4-04cda491a72e',
        category_id: '550e8400-e29b-41d4-a716-446655440004',
        book_name: 'AWS Lambda 实战',
        description: 'Serverless 架构设计和 Lambda 最佳实践',
        created_at: new Date(),
      },
      {
        id: 'df974fa9-f8e2-4864-a35c-11f4d1455a7e',
        category_id: '550e8400-e29b-41d4-a716-446655440004',
        book_name: 'Kubernetes 权威指南',
        description: 'K8s 集群部署、应用编排和运维管理',
        created_at: new Date(),
      },
      {
        id: '3586b6f3-3d17-4f9b-98a9-e4518b537f88',
        category_id: '550e8400-e29b-41d4-a716-446655440004',
        book_name: 'AWS 云平台架构实战',
        description: 'AWS 服务选型、架构设计和成本优化',
        created_at: new Date(),
      },

      // 人工智能类
      {
        id: '8dabdaab-686e-4546-998f-5b6487b57b37',
        category_id: '550e8400-e29b-41d4-a716-446655440005',
        book_name: '深度学习',
        description: 'Ian Goodfellow 经典之作，深度学习理论基础',
        created_at: new Date(),
      },
      {
        id: '9a111141-a91e-47db-aad1-df62e19f875b',
        category_id: '550e8400-e29b-41d4-a716-446655440005',
        book_name: '动手学深度学习',
        description: '结合 PyTorch 和 TensorFlow 的深度学习实战教程',
        created_at: new Date(),
      },
      {
        id: '8eaba21a-f94e-41b6-bc7e-2d0022b61ce6',
        category_id: '550e8400-e29b-41d4-a716-446655440005',
        book_name: 'LLM 应用开发实战',
        description: '大语言模型的提示工程、微调和应用开发',
        created_at: new Date(),
      },
    ])
    .returningAll()
    .execute();

  console.log(`✅ 已插入 ${books.length} 本书籍`);
  console.log('\n🎉 种子数据初始化完成！');
}
