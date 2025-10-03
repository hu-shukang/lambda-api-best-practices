import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { SCHEMA } from '@/utils/schema.util';

export const schema = APIGatewayProxyEventSchema.extend({
  pathParameters: z.object({
    id: SCHEMA.common.id,
  }),
});
