import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { registry } from '@/utils/openapi.util';
import { SCHEMA } from '@/utils/schema.util';

const queryParamsSchema = z.object({
  keyword: SCHEMA.common.keyword,
  offset: SCHEMA.common.offset,
  limit: SCHEMA.common.limit,
});

const responseSchema = z.object({
  items: z.array(
    z.object({
      id: SCHEMA.common.id,
      categoryId: SCHEMA.category.categoryId,
      bookName: SCHEMA.book.bookName,
      description: SCHEMA.book.description,
      createdAt: SCHEMA.common.createdAt,
      updatedAt: SCHEMA.common.updatedAt.optional(),
    }),
  ),
  total: z.number().describe('总数'),
});

// 注册到 OpenAPI
registry.registerPath({
  method: 'get',
  path: '/book',
  summary: '查询书籍',
  description: '根据关键词分页查询书籍列表',
  tags: ['Book'],
  request: {
    query: queryParamsSchema,
  },
  responses: {
    200: {
      description: '查询成功',
      content: {
        'application/json': {
          schema: responseSchema,
        },
      },
    },
    400: {
      description: '请求参数错误',
    },
    500: {
      description: '服务器内部错误',
    },
  },
});

export const schema = APIGatewayProxyEventSchema.extend({
  queryStringParameters: queryParamsSchema,
});
