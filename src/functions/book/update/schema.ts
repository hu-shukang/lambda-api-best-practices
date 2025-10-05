import { JSONStringified } from '@aws-lambda-powertools/parser/helpers';
import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { registry } from '@/utils/openapi.util';
import { SCHEMA } from '@/utils/schema.util';

const pathParamsSchema = z.object({
  id: SCHEMA.common.id,
});

const requestBodySchema = z.object({
  categoryId: SCHEMA.category.categoryId,
  bookName: SCHEMA.book.bookName,
  description: SCHEMA.book.description,
});

const responseSchema = z.object({
  success: z.boolean().describe('操作是否成功'),
});

// 注册到 OpenAPI
registry.registerPath({
  method: 'put',
  path: '/book/{id}',
  summary: '更新书籍',
  description: '根据 ID 更新书籍信息',
  tags: ['Book'],
  request: {
    params: pathParamsSchema,
    body: {
      content: {
        'application/json': {
          schema: requestBodySchema,
        },
      },
    },
  },
  responses: {
    200: {
      description: '更新成功',
      content: {
        'application/json': {
          schema: responseSchema,
        },
      },
    },
    400: {
      description: '请求参数错误',
    },
    404: {
      description: '书籍不存在',
    },
    500: {
      description: '服务器内部错误',
    },
  },
});

export const schema = APIGatewayProxyEventSchema.extend({
  pathParameters: pathParamsSchema,
  body: JSONStringified(requestBodySchema),
});
