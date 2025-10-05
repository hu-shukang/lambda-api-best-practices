import * as cdk from 'aws-cdk-lib';
import * as iam from 'aws-cdk-lib/aws-iam';

export class CommonFactory {
  constructor(protected stack: cdk.Stack) {}

  public getLambdaAccessRole() {
    return iam.Role.fromRoleArn(
      this.stack,
      `${process.env.API_NAME}-lambda-access-role-${process.env.NODE_ENV}`,
      process.env.LAMBDA_ACCESS_ROLE_ARN,
      {
        mutable: true,
      },
    );
  }
}
