import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { SCHEMA } from '@/utils/schema.util';

export const schema = APIGatewayProxyEventSchema.extend({
  queryStringParameters: z.object({
    keywork: SCHEMA.common.keywork,
    offset: SCHEMA.common.offset,
    limit: SCHEMA.common.limit,
  }),
});
