import { Logger } from '@aws-lambda-powertools/logger';
import { search } from '@aws-lambda-powertools/logger/correlationId';
import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { parser } from '@aws-lambda-powertools/parser/middleware';
import middy from '@middy/core';
import httpErrorHandler from '@middy/http-error-handler';
import createError from 'http-errors';

import { createKysely } from '@/database';
import { serializer } from '@/utils/response.util';

import { schema } from './schema';

const logger = new Logger({ serviceName: '更新书籍', correlationIdSearchFn: search });

const db = createKysely(logger);

export const handler = middy()
  .use(injectLambdaContext(logger, { logEvent: true, correlationIdPath: 'requestContext.requestId' }))
  .use(httpErrorHandler())
  .use(serializer())
  .use(parser({ schema: schema }))
  .handler(async (event) => {
    const { id } = event.pathParameters;
    const result = await db
      .updateTable('book_tbl')
      .set({ ...event.body, updatedAt: new Date() })
      .where('id', '=', id)
      .executeTakeFirst();
    if (result.numUpdatedRows !== 1n) {
      throw new createError.NotFound();
    }
    return {
      statusCode: 204,
    };
  });
