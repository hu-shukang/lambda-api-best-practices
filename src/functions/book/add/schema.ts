import { JSONStringified } from '@aws-lambda-powertools/parser/helpers';
import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { registry } from '@/utils/openapi.util';
import { SCHEMA } from '@/utils/schema.util';

const requestBodySchema = z.object({
  categoryId: SCHEMA.category.categoryId,
  bookName: SCHEMA.book.bookName,
  description: SCHEMA.book.description,
});

const responseSchema = z.object({
  id: SCHEMA.common.id,
});

// 注册到 OpenAPI
registry.registerPath({
  method: 'post',
  path: '/book',
  summary: '新增书籍',
  description: '创建一本新书籍记录',
  tags: ['Book'],
  request: {
    body: {
      content: {
        'application/json': {
          schema: requestBodySchema,
        },
      },
    },
  },
  responses: {
    201: {
      description: '书籍创建成功',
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
  body: JSONStringified(requestBodySchema),
});
