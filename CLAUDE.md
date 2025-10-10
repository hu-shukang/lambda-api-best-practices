# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

这是一个 AWS Lambda API 最佳实践项目，使用 Bun 运行时、TypeScript、Kysely ORM 和 PostgreSQL 数据库。项目演示了如何在 Lambda 环境中优化数据库连接和查询。

## 技术栈

- **运行时**: Bun v1.2.21+
- **语言**: TypeScript (ESNext, strict mode)
- **数据库**: PostgreSQL
- **ORM**: Kysely 0.28.7
- **工具库**:
  - AWS Lambda Powertools (Logger, Parser)
  - Zod 4.x (数据验证)
  - dayjs (日期处理)

## 常用命令

### 开发

```bash
bun run index.ts          # 运行主程序
bun install               # 安装依赖
```

### 代码质量

```bash
bun run lint              # 运行 ESLint 并自动修复
bun run format            # 使用 Prettier 格式化代码
bun run format:check      # 检查代码格式
```

### 数据库迁移 (Kysely)

所有数据库命令需要环境变量 (从 `env/.env` 加载):

```bash
bun run kysely:init                # 初始化 Kysely
bun run kysely:migrate:make        # 创建新迁移 (TypeScript)
bun run kysely:migrate:latest      # 运行所有待执行迁移
bun run kysely:migrate:up          # 执行下一个迁移
bun run kysely:migrate:down        # 回滚最后一个迁移
bun run kysely:seed:make           # 创建种子文件
bun run kysely:seed:run            # 运行种子数据
```

## 架构要点

### 数据库连接池设计 (Lambda 优化)

位置: `src/database/index.ts`

项目针对 AWS Lambda 环境进行了关键优化:

- **单例模式**: 使用全局 `pool` 变量在 Lambda 容器重用期间复用连接
- **连接池配置**:
  - `max: 1` - 每个 Lambda 实例仅保持一个连接 (避免连接数爆炸)
  - `idleTimeoutMillis: 60000` - 空闲 1 分钟后自动关闭
  - `keepAlive: true` - 保持连接活跃
  - `connectionTimeoutMillis: 5000` - 5 秒连接超时
- **连接事件监听**: 通过 Logger 记录连接的 connect/release/remove 事件

### Kysely 配置

两个配置文件服务不同目的:

1. **`.config/kysely.config.ts`** - Kysely CLI 工具配置
   - 用于迁移和种子命令
   - 使用标准连接池 (`max: 10`)
   - 迁移文件位置: `.config/migrations/`
   - 种子文件位置: `seeds/`

2. **`src/database/index.ts`** - 运行时 Kysely 实例
   - 用于实际应用代码
   - Lambda 优化配置 (`max: 1`)
   - 包含三个插件:
     - `CamelCasePlugin` - 自动转换 snake_case ↔️ camelCase
     - `ParseJSONResultsPlugin` - 自动解析 JSONB 列
     - `DateToStringPlugin` - 将 Date 对象转为 ISO 字符串

### 自定义 Kysely 插件

**DateToStringPlugin** (`src/database/plugins/date-to-string.plugin.ts`):

- 转换所有查询结果中的 Date 对象为 ISO 8601 字符串
- 使用 dayjs 进行格式化
- 确保 Lambda 响应的 JSON 序列化一致性

### 数据库类型系统

位置: `src/database/types/`

- **Database interface** (`index.ts`) - Kysely 的核心类型,定义所有表
- **表类型** (如 `book.type.ts`, `category.type.ts`) - 各表的 TypeScript 类型定义
- 类型与数据库架构保持同步,通过迁移管理

### 代码规范配置

- **TypeScript**:
  - 严格模式 (`strict: true`)
  - 检查未检查的索引访问 (`noUncheckedIndexedAccess: true`)
  - 禁用未使用变量/参数检查 (开发灵活性)
- **ESLint**:
  - TypeScript recommended 规则
  - Prettier 集成
  - `.config/` 目录下允许 `any` 类型
- **Prettier**:
  - 导入自动排序 (`@trivago/prettier-plugin-sort-imports`)

## 环境变量

需要在 `env/.env` 文件中配置:

```
DB_NAME=your_database
DB_HOST=localhost
DB_USER=your_user
DB_PASSWORD=your_password
DB_PORT=5432
```

## 迁移文件位置

- 迁移文件: `.config/migrations/`
- 迁移文件命名格式: `{timestamp}_{name}.ts`
- 种子文件: `seeds/`

## 开发注意事项

1. **创建新表时**:
   - 运行 `bun run kysely:migrate:make` 创建迁移文件
   - 在 `src/database/types/` 添加对应的 TypeScript 类型
   - 更新 `src/database/types/index.ts` 中的 Database interface

2. **Lambda 环境下的数据库连接**:
   - 永远不要在 handler 内部创建新的连接池
   - 利用 Lambda 容器重用,在全局作用域初始化连接
   - 监控连接数,避免超过 RDS 连接限制

3. **类型安全**:
   - 充分利用 Kysely 的类型推导
   - 避免使用 `any`,除非在 `.config/` 目录中
   - 使用 Zod 进行运行时数据验证
