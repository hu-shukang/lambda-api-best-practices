import { Logger } from '@aws-lambda-powertools/logger';
import { search } from '@aws-lambda-powertools/logger/correlationId';
import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { parser } from '@aws-lambda-powertools/parser/middleware';
import middy from '@middy/core';
import httpErrorHandler from '@middy/http-error-handler';

import { createKysely } from '@/database';
import { serializer } from '@/utils/response.util';

import { schema } from './schema';

const logger = new Logger({ serviceName: '查询类别', correlationIdSearchFn: search });

const db = createKysely(logger);

export const handler = middy()
  .use(injectLambdaContext(logger, { logEvent: true, correlationIdPath: 'requestContext.requestId' }))
  .use(httpErrorHandler())
  .use(serializer())
  .use(parser({ schema: schema }))
  .handler(async (event) => {
    const { categoryName, limit, offset } = event.queryStringParameters;
    const result = await db
      .selectFrom('category_tbl as c')
      .selectAll()
      .select((eb) => eb.fn.count<number>('c.id').over().as('totalCount'))
      .where('c.categoryName', 'like', `%${categoryName}%`)
      .offset(offset)
      .limit(limit)
      .execute();
    const items = result.map(({ totalCount: _, ...item }) => item);
    const total = result[0]?.totalCount ?? 0;
    return {
      statusCode: 200,
      body: { items, total },
    };
  });
