import * as cdk from 'aws-cdk-lib';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';

import { CommonFactory } from './common.factory';

export class ApiGatewayFactory extends CommonFactory {
  private api: apigateway.RestApi;

  private constructor(stack: cdk.Stack) {
    super(stack);
  }

  static init(stack: cdk.Stack) {
    return new ApiGatewayFactory(stack);
  }

  public createAPI(): apigateway.RestApi {
    const { API_NAME, SUFFIX } = process.env;

    /** API Gateway */
    this.api = new apigateway.RestApi(this.stack, `${API_NAME}-api${SUFFIX}`, {
      restApiName: `${API_NAME}-api${SUFFIX}`,
      cloudWatchRole: false,
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'Authorization'],
      },
      // 启用 OpenAPI 文档导出
      deploy: true,
      deployOptions: {
        stageName: 'prod',
        description: 'Production stage with OpenAPI documentation',
      },
      // 添加描述信息,会出现在导出的 OpenAPI 文档中
      description: '基于 AWS Lambda、Kysely 和 PostgreSQL 的最佳实践 API',
    });

    return this.api;
  }

  /**
   * 创建资源和方法的辅助函数
   */
  private addLambdaIntegration(resource: apigateway.IResource, method: string, lambdaFunction: lambda.IFunction) {
    resource.addMethod(
      method,
      new apigateway.LambdaIntegration(lambdaFunction, {
        proxy: true,
      }),
    );
  }

  /**
   * 集成 Book 相关的 Lambda 函数
   */
  public integrateBookLambdas(lambdas: {
    add: lambda.IFunction;
    query: lambda.IFunction;
    update: lambda.IFunction;
    delete: lambda.IFunction;
  }) {
    const bookResource = this.api.root.addResource('book');

    // POST /book - 新增书籍
    this.addLambdaIntegration(bookResource, 'POST', lambdas.add);

    // GET /book - 查询书籍
    this.addLambdaIntegration(bookResource, 'GET', lambdas.query);

    // /book/{id} 资源
    const bookIdResource = bookResource.addResource('{id}');

    // PUT /book/{id} - 更新书籍
    this.addLambdaIntegration(bookIdResource, 'PUT', lambdas.update);

    // DELETE /book/{id} - 删除书籍
    this.addLambdaIntegration(bookIdResource, 'DELETE', lambdas.delete);
  }

  /**
   * 集成 Category 相关的 Lambda 函数
   */
  public integrateCategoryLambdas(lambdas: {
    add: lambda.IFunction;
    query: lambda.IFunction;
    delete: lambda.IFunction;
  }) {
    const categoryResource = this.api.root.addResource('category');

    // POST /category - 新增类别
    this.addLambdaIntegration(categoryResource, 'POST', lambdas.add);

    // GET /category - 查询类别
    this.addLambdaIntegration(categoryResource, 'GET', lambdas.query);

    // /category/{id} 资源
    const categoryIdResource = categoryResource.addResource('{id}');

    // DELETE /category/{id} - 删除类别
    this.addLambdaIntegration(categoryIdResource, 'DELETE', lambdas.delete);
  }

  /**
   * 获取 API Gateway 的 URL
   */
  public getApiUrl(): string {
    return this.api.url;
  }
}
