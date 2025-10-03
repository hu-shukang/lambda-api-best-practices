import { Logger } from '@aws-lambda-powertools/logger';
import { search } from '@aws-lambda-powertools/logger/correlationId';
import { injectLambdaContext } from '@aws-lambda-powertools/logger/middleware';
import { parser } from '@aws-lambda-powertools/parser/middleware';
import middy from '@middy/core';
import httpErrorHandler from '@middy/http-error-handler';
import { randomUUID } from 'crypto';

import { createKysely } from '@/database';
import { serializer } from '@/utils/response.util';

import { schema } from './schema';

const logger = new Logger({ serviceName: '新增类别', correlationIdSearchFn: search });

const db = createKysely(logger);

export const handler = middy()
  .use(injectLambdaContext(logger, { logEvent: true, correlationIdPath: 'requestContext.requestId' }))
  .use(httpErrorHandler())
  .use(serializer())
  .use(parser({ schema: schema }))
  .handler(async (event) => {
    const id = randomUUID();
    await db
      .insertInto('category_tbl')
      .values({
        ...event.body,
        id,
        createdAt: new Date(),
      })
      .executeTakeFirst();

    return {
      statusCode: 201,
      body: { id },
    };
  });
