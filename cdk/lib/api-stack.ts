import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';

import { ApiGatewayFactory } from './factory/apigateway.factory';
import { LambdaFactory } from './factory/lambda.factory';

export class APIStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // 初始化 Factory
    const lambdaFactory = LambdaFactory.init(this);
    const apiGatewayFactory = ApiGatewayFactory.init(this);

    // 创建 API Gateway
    apiGatewayFactory.createAPI();

    // 创建所有 Lambda 函数
    const bookLambdas = lambdaFactory.createAllBookLambdas();
    const categoryLambdas = lambdaFactory.createAllCategoryLambdas();

    // 集成 Lambda 到 API Gateway
    apiGatewayFactory.integrateBookLambdas(bookLambdas);
    apiGatewayFactory.integrateCategoryLambdas(categoryLambdas);

    // 输出 API Gateway URL
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: apiGatewayFactory.getApiUrl(),
      description: 'API Gateway URL',
      exportName: `${process.env.API_NAME}-api-url-${process.env.NODE_ENV}`,
    });

    // 输出 OpenAPI 文档 URL
    const api = apiGatewayFactory['api']; // 访问私有属性
    new cdk.CfnOutput(this, 'OpenAPIDocumentUrl', {
      value: `https://${api.restApiId}.execute-api.${this.region}.amazonaws.com/prod/api-docs`,
      description: 'OpenAPI 文档导出 URL (在 API Gateway 控制台查看)',
    });
  }
}
