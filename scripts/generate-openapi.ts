import { writeFileSync } from 'fs';
import { resolve } from 'path';

// 导入所有 schema 文件以触发 OpenAPI 路由注册
import '@/functions/book/add/schema';
import '@/functions/book/delete/schema';
import '@/functions/book/query/schema';
import '@/functions/book/update/schema';
import '@/functions/category/add/schema';
import '@/functions/category/delete/schema';
import '@/functions/category/query/schema';
import { generateOpenAPIDocument } from '@/utils/openapi.util';

/**
 * 生成 OpenAPI 文档并保存到文件
 */
function main() {
  console.log('开始生成 OpenAPI 文档...');

  const openApiDocument = generateOpenAPIDocument();

  const outputPath = resolve(process.cwd(), 'docs/openapi.json');
  writeFileSync(outputPath, JSON.stringify(openApiDocument, null, 2), 'utf-8');

  console.log(`✅ OpenAPI 文档已生成: ${outputPath}`);
}

main();
