import { JSONStringified } from '@aws-lambda-powertools/parser/helpers';
import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import { z } from 'zod';

import { registry } from '@/utils/openapi.util';
import { SCHEMA } from '@/utils/schema.util';

const requestBodySchema = z.object({
  categoryName: SCHEMA.category.categoryName,
});

const responseSchema = z.object({
  id: SCHEMA.common.id,
});

// 注册到 OpenAPI
registry.registerPath({
  method: 'post',
  path: '/category',
  summary: '新增分类',
  description: '创建一个新的书籍分类',
  tags: ['Category'],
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
      description: '分类创建成功',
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
