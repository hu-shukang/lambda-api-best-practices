import dayjs from 'dayjs';
import {
  type KyselyPlugin,
  type PluginTransformQueryArgs,
  type PluginTransformResultArgs,
  type QueryResult,
  type RootOperationNode,
  type UnknownRow,
} from 'kysely';

export class DateToStringPlugin implements KyselyPlugin {
  // 我们只需要关心结果的转换，所以只实现 transformResult 方法
  transformQuery(args: PluginTransformQueryArgs): RootOperationNode {
    return args.node;
  }

  async transformResult(args: PluginTransformResultArgs): Promise<QueryResult<UnknownRow>> {
    const { result } = args;

    if (result.rows && Array.isArray(result.rows)) {
      // 遍历结果的每一行
      for (const row of result.rows) {
        // 遍历行中的每一个键（列）
        for (const key in row) {
          if (Object.prototype.hasOwnProperty.call(row, key)) {
            const value = row[key];
            // 如果值是 Date 的实例，就地转换它
            if (value instanceof Date) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (row as any)[key] = dayjs(value).toISOString();
            }
          }
        }
      }
    }

    return result;
  }
}
