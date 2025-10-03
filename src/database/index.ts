import { Logger } from '@aws-lambda-powertools/logger';
import { CamelCasePlugin, Kysely, ParseJSONResultsPlugin, PostgresDialect } from 'kysely';
import { Pool } from 'pg';

import { DateToStringPlugin } from './plugins/date-to-string.plugin';
import type { Database } from './types';

let pool: Pool | null = null;

export function getPool(logger: Logger): Pool {
  if (!pool) {
    pool = new Pool({
      database: process.env.DB_NAME,
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT),
      max: 1, // 每个 Lambda 实例只要 1 个连接
      idleTimeoutMillis: 60000, // 1分钟空闲后关闭
      keepAlive: true,
      keepAliveInitialDelayMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    pool.on('connect', () => {
      logger.info('New DB connection established');
    });

    pool.on('release', () => {
      logger.info('DB connection released');
    });

    pool.on('remove', () => {
      logger.info('DB connection removed');
    });
  }

  return pool;
}

export function createKysely(logger: Logger) {
  const dialect = new PostgresDialect({
    pool: getPool(logger),
  });
  return new Kysely<Database>({
    dialect: dialect,
    log(event): void {
      logger.info(`SQL: ${event.query.sql.split('\n').join(' ').replace(/\s+/g, ' ')}`);
      logger.info(`Parameters: ${JSON.stringify(event.query.parameters)}`);
      logger.info(`Duration: ${event.queryDurationMillis.toFixed(0)} ms`);
    },
    plugins: [new CamelCasePlugin(), new ParseJSONResultsPlugin(), new DateToStringPlugin()],
  });
}
