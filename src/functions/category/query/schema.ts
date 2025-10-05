import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { registry } from '@/utils/openapi.util';
import { SCHEMA } from '@/utils/schema.util';

const queryParamsSchema = z.object({
  categoryName: SCHEMA.category.categoryName,
  offset: SCHEMA.common.offset,
  limit: SCHEMA.common.limit,
});

const responseSchema = z.object({
  items: z.array(
    z.object({
      id: SCHEMA.common.id,
      categoryName: SCHEMA.category.categoryName,
      createdAt: SCHEMA.common.createdAt,
      updatedAt: SCHEMA.common.updatedAt.optional(),
    }),
  ),
  total: z.number().describe('总数'),
});

// 注册到 OpenAPI
registry.registerPath({
  method: 'get',
  path: '/category',
  summary: '查询分类',
  description: '根据分类名称分页查询分类列表',
  tags: ['Category'],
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
