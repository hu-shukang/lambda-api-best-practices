import { JSONStringified } from '@aws-lambda-powertools/parser/helpers';
import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import { z } from 'zod';

import { SCHEMA } from '@/utils/schema.util';

export const schema = APIGatewayProxyEventSchema.extend({
  body: JSONStringified(
    z.object({
      categoryName: SCHEMA.category.categoryName,
    }),
  ),
});
