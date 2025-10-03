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
      .selectFrom('category_tbl')
      .selectAll()
      .where('categoryName', 'like', `%${categoryName}%`)
      .offset(offset)
      .limit(limit)
      .execute();
    return {
      statusCode: 200,
      body: result,
    };
  });
