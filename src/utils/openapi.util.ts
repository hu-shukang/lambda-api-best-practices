import { OpenAPIRegistry, OpenApiGeneratorV3, extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';

// 扩展 Zod 以支持 OpenAPI
extendZodWithOpenApi(z);

/**
 * OpenAPI 注册器单例
 */
export const registry = new OpenAPIRegistry();

/**
 * 生成 OpenAPI 文档
 */
export function generateOpenAPIDocument() {
  const generator = new OpenApiGeneratorV3(registry.definitions);

  return generator.generateDocument({
    openapi: '3.0.0',
    info: {
      version: '1.0.0',
      title: 'Lambda API Best Practices',
      description: '基于 AWS Lambda、Kysely 和 PostgreSQL 的最佳实践 API',
    },
    servers: [
      {
        url: process.env.API_URL || 'https://api.example.com',
        description: 'API Gateway Endpoint',
      },
    ],
  });
}
