import { JSONStringified } from '@aws-lambda-powertools/parser/helpers';
import { APIGatewayProxyEventSchema } from '@aws-lambda-powertools/parser/schemas/api-gateway';
import z from 'zod';

import { SCHEMA } from '@/utils/schema.util';

export const schema = APIGatewayProxyEventSchema.extend({
  pathParameters: z.object({
    id: SCHEMA.common.id,
  }),
  body: JSONStringified(
    z.object({
      categoryId: SCHEMA.category.categoryId,
      bookName: SCHEMA.book.bookName,
      description: SCHEMA.book.description,
    }),
  ),
});
