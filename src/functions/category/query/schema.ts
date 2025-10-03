import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { SCHEMA } from '@/utils/schema.util';

export const schema = APIGatewayProxyEventSchema.extend({
  queryStringParameters: z.object({
    categoryName: SCHEMA.category.categoryName,
    offset: SCHEMA.common.offset,
    limit: SCHEMA.common.limit,
  }),
});
