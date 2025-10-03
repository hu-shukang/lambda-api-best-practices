import { Logger } from '@aws-lambda-powertools/logger';
import { search } from '@aws-lambda-powertools/logger/correlationId';
import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { parser } from '@aws-lambda-powertools/parser/middleware';
import middy from '@middy/core';
import httpErrorHandler from '@middy/http-error-handler';

import { createKysely } from '@/database';
import { serializer } from '@/utils/response.util';

import { schema } from './schema';

const logger = new Logger({ serviceName: '查询书籍', correlationIdSearchFn: search });

const db = createKysely(logger);

export const handler = middy()
  .use(injectLambdaContext(logger, { logEvent: true, correlationIdPath: 'requestContext.requestId' }))
  .use(httpErrorHandler())
  .use(serializer())
  .use(parser({ schema: schema }))
  .handler(async (event) => {
    const { keywork, limit, offset } = event.queryStringParameters;
    const pattern = `%${keywork}%`;
    const result = await db
      .selectFrom('book_tbl as b')
      .innerJoin('category_tbl as c', 'b.categoryId', 'c.id')
      .selectAll('b')
      .select(['c.categoryName'])
      .where((eb) =>
        eb.or([
          eb('b.bookName', 'like', pattern),
          eb('b.description', 'like', pattern),
          eb('c.categoryName', 'like', pattern),
        ]),
      )
      .offset(offset)
      .limit(limit)
      .execute();
    return {
      statusCode: 200,
      body: result,
    };
  });
