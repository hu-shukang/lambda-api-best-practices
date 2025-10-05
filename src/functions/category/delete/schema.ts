import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { registry } from '@/utils/openapi.util';
import { SCHEMA } from '@/utils/schema.util';

const pathParamsSchema = z.object({
  id: SCHEMA.common.id,
});

const responseSchema = z.object({
  success: z.boolean().describe('操作是否成功'),
});

// 注册到 OpenAPI
registry.registerPath({
  method: 'delete',
  path: '/category/{id}',
  summary: '删除分类',
  description: '根据 ID 删除分类',
  tags: ['Category'],
  request: {
    params: pathParamsSchema,
  },
  responses: {
    200: {
      description: '删除成功',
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
      description: '分类不存在',
    },
    500: {
      description: '服务器内部错误',
    },
  },
});

export const schema = APIGatewayProxyEventSchema.extend({
  pathParameters: pathParamsSchema,
});
