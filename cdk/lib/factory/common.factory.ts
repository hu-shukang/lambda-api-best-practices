import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';

export class CommonFactory {
  private cache: Map<string, cdk.IResource>;

  constructor(protected stack: cdk.Stack) {
    this.cache = new Map<string, cdk.IResource>();
  }

  private getTryCache<T extends cdk.IResource>(key: string, lookup: () => T) {
    if (this.cache.has(key)) {
      return this.cache.get(key) as T;
    }
    const resource = lookup();
    this.cache.set(key, resource);
    return resource;
  }

  public getLambdaAccessRole() {
    console.log('process.env', process.env);
    const { API_NAME, NODE_ENV, LAMBDA_ACCESS_ROLE_ARN } = process.env;
    const key = `${API_NAME}-lambda-access-role-${NODE_ENV}`;
    return this.getTryCache(key, () => {
      return iam.Role.fromRoleArn(this.stack, key, LAMBDA_ACCESS_ROLE_ARN, {
        mutable: true,
      });
    });
  }

  /**
   * 通过 CloudFormation Output 获取 VPC
   */
  public getVpcFromOutput() {
    const { API_NAME, NODE_ENV } = process.env;
    const key = `${API_NAME}-vpc-id-${NODE_ENV}`;

    return this.getTryCache(key, () => {
      const vpcId = cdk.Fn.importValue(key);
      return ec2.Vpc.fromLookup(this.stack, key, {
        vpcId,
      });
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Public Security Group
   */
  public getPublicSecurityGroupFromOutput() {
    const { API_NAME, NODE_ENV } = process.env;
    const key = `${API_NAME}-public-sg-id-${NODE_ENV}`;

    return this.getTryCache(key, () => {
      const securityGroupId = cdk.Fn.importValue(key);
      return ec2.SecurityGroup.fromSecurityGroupId(this.stack, key, securityGroupId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Private Security Group
   */
  public getPrivateSecurityGroupFromOutput() {
    const { API_NAME, NODE_ENV } = process.env;
    const key = `${API_NAME}-private-sg-id-${NODE_ENV}`;

    return this.getTryCache(key, () => {
      const securityGroupId = cdk.Fn.importValue(key);
      return ec2.SecurityGroup.fromSecurityGroupId(this.stack, key, securityGroupId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Isolated Security Group
   */
  public getIsolatedSecurityGroupFromOutput() {
    const { API_NAME, NODE_ENV } = process.env;
    const key = `${API_NAME}-isolated-sg-id-${NODE_ENV}`;

    return this.getTryCache(key, () => {
      const securityGroupId = cdk.Fn.importValue(key);
      return ec2.SecurityGroup.fromSecurityGroupId(this.stack, key, securityGroupId);
    });
  }
}
