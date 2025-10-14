import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import path from 'path';

import { CommonFactory } from './common.factory';

type FunctionProps = Omit<nodejs.NodejsFunctionProps, 'functionName'> &
  Required<Pick<nodejs.NodejsFunction, 'functionName'>>;

export class LambdaFactory extends CommonFactory {
  private baseDir = '../../../src/functions';

  private constructor(stack: cdk.Stack) {
    super(stack);
  }

  static init(stack: cdk.Stack) {
    return new LambdaFactory(stack);
  }

  private createLambda(props: FunctionProps) {
    const secret = this.getDBSecretFromOutput();
    return new nodejs.NodejsFunction(this.stack, props.functionName, {
      runtime: lambda.Runtime.NODEJS_22_X,
      role: this.getLambdaAccessRole(),
      timeout: cdk.Duration.minutes(1),
      layers: [this.getPowertoolsLayer()],
      memorySize: 1024,
      handler: 'handler',
      vpc: this.getVpcFromOutput(),
      vpcSubnets: { subnets: [this.getPrivateSubnetA(), this.getPrivateSubnetC()] },
      bundling: {
        format: nodejs.OutputFormat.ESM,
        externalModules: ['@aws-lambda-powertools/*', '@aws-sdk/*'],
      },
      environment: {
        DB_HOST: secret.secretValueFromJson('host').unsafeUnwrap(),
        DB_PORT: secret.secretValueFromJson('port').unsafeUnwrap(),
        DB_NAME: secret.secretValueFromJson('dbname').unsafeUnwrap(),
        DB_USER: secret.secretValueFromJson('username').unsafeUnwrap(),
        DB_PASSWORD: secret.secretValueFromJson('password').unsafeUnwrap(),
      },
      ...props,
    });
  }

  // Book 相关 Lambda 函数
  public createBookAddLambda() {
    const { appName, env } = this.context;
    return this.createLambda({
      functionName: `${appName}-book-add-${env}`,
      entry: path.join(__dirname, this.baseDir, '/book/add/index.ts'),
    });
  }

  public createBookQueryLambda() {
    const { appName, env } = this.context;
    return this.createLambda({
      functionName: `${appName}-book-query-${env}`,
      entry: path.join(__dirname, this.baseDir, '/book/query/index.ts'),
    });
  }

  public createBookUpdateLambda() {
    const { appName, env } = this.context;
    return this.createLambda({
      functionName: `${appName}-book-update-${env}`,
      entry: path.join(__dirname, this.baseDir, '/book/update/index.ts'),
    });
  }

  public createBookDeleteLambda() {
    const { appName, env } = this.context;
    return this.createLambda({
      functionName: `${appName}-book-delete-${env}`,
      entry: path.join(__dirname, this.baseDir, '/book/delete/index.ts'),
    });
  }

  // Category 相关 Lambda 函数
  public createCategoryAddLambda() {
    const { appName, env } = this.context;
    return this.createLambda({
      functionName: `${appName}-category-add-${env}`,
      entry: path.join(__dirname, this.baseDir, '/category/add/index.ts'),
    });
  }

  public createCategoryQueryLambda() {
    const { appName, env } = this.context;
    return this.createLambda({
      functionName: `${appName}-category-query-${env}`,
      entry: path.join(__dirname, this.baseDir, '/category/query/index.ts'),
    });
  }

  public createCategoryDeleteLambda() {
    const { appName, env } = this.context;
    return this.createLambda({
      functionName: `${appName}-category-delete-${env}`,
      entry: path.join(__dirname, this.baseDir, '/category/delete/index.ts'),
    });
  }

  // 批量创建方法
  public createAllBookLambdas() {
    return {
      add: this.createBookAddLambda(),
      query: this.createBookQueryLambda(),
      update: this.createBookUpdateLambda(),
      delete: this.createBookDeleteLambda(),
    };
  }

  public createAllCategoryLambdas() {
    return {
      add: this.createCategoryAddLambda(),
      query: this.createCategoryQueryLambda(),
      delete: this.createCategoryDeleteLambda(),
    };
  }
}
