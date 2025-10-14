import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as rds from 'aws-cdk-lib/aws-rds';

import { AVAILABILITY_ZONES, Context, getContext } from '../../bin/context';

export class CommonFactory {
  private cache: Map<string, cdk.IResource>;
  protected context: Context;

  constructor(protected stack: cdk.Stack) {
    this.cache = new Map<string, cdk.IResource>();
    const env = stack.node.tryGetContext('env') || 'it';
    this.context = getContext(env);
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
    const { env, appName, lambdaAccessRoleArn } = this.context;
    const key = `${appName}-lambda-access-role-${env}`;
    return this.getTryCache(key, () => {
      return iam.Role.fromRoleArn(this.stack, key, lambdaAccessRoleArn, {
        mutable: true,
      });
    });
  }

  /**
   * 通过 CloudFormation Output 获取 VPC
   */
  public getVpcFromOutput() {
    const { appName, env } = this.context;
    const key = `${appName}-vpc-id-${env}`;

    return this.getTryCache(key, () => {
      const vpcId = cdk.Fn.importValue(key);
      return ec2.Vpc.fromVpcAttributes(this.stack, key, {
        vpcId: vpcId,
        availabilityZones: [AVAILABILITY_ZONES.A, AVAILABILITY_ZONES.C],
      });
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Public Subnet A
   */
  public getPublicSubnetA() {
    const { appName, env } = this.context;
    const key = `${appName}-public-subnet-a-${env}`;

    return this.getTryCache(key, () => {
      const subnetId = cdk.Fn.importValue(key);
      return ec2.Subnet.fromSubnetId(this.stack, key, subnetId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Public Subnet C
   */
  public getPublicSubnetC() {
    const { appName, env } = this.context;
    const key = `${appName}-public-subnet-c-${env}`;

    return this.getTryCache(key, () => {
      const subnetId = cdk.Fn.importValue(key);
      return ec2.Subnet.fromSubnetId(this.stack, key, subnetId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Private Subnet A
   */
  public getPrivateSubnetA() {
    const { appName, env } = this.context;
    const key = `${appName}-private-subnet-a-${env}`;

    return this.getTryCache(key, () => {
      const subnetId = cdk.Fn.importValue(key);
      return ec2.Subnet.fromSubnetId(this.stack, key, subnetId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Private Subnet C
   */
  public getPrivateSubnetC() {
    const { appName, env } = this.context;
    const key = `${appName}-private-subnet-c-${env}`;

    return this.getTryCache(key, () => {
      const subnetId = cdk.Fn.importValue(key);
      return ec2.Subnet.fromSubnetId(this.stack, key, subnetId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Isolated Subnet A
   */
  public getIsolatedSubnetA() {
    const { appName, env } = this.context;
    const key = `${appName}-isolated-subnet-a-${env}`;

    return this.getTryCache(key, () => {
      const subnetId = cdk.Fn.importValue(key);
      return ec2.Subnet.fromSubnetId(this.stack, key, subnetId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Isolated Subnet C
   */
  public getIsolatedSubnetC() {
    const { appName, env } = this.context;
    const key = `${appName}-isolated-subnet-c-${env}`;

    return this.getTryCache(key, () => {
      const subnetId = cdk.Fn.importValue(key);
      return ec2.Subnet.fromSubnetId(this.stack, key, subnetId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Public Security Group
   */
  public getPublicSecurityGroupFromOutput() {
    const { appName, env } = this.context;
    const key = `${appName}-public-sg-id-${env}`;

    return this.getTryCache(key, () => {
      const securityGroupId = cdk.Fn.importValue(key);
      return ec2.SecurityGroup.fromSecurityGroupId(this.stack, key, securityGroupId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Private Security Group
   */
  public getPrivateSecurityGroupFromOutput() {
    const { appName, env } = this.context;
    const key = `${appName}-private-sg-id-${env}`;

    return this.getTryCache(key, () => {
      const securityGroupId = cdk.Fn.importValue(key);
      return ec2.SecurityGroup.fromSecurityGroupId(this.stack, key, securityGroupId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 Isolated Security Group
   */
  public getIsolatedSecurityGroupFromOutput() {
    const { appName, env } = this.context;
    const key = `${appName}-isolated-sg-id-${env}`;

    return this.getTryCache(key, () => {
      const securityGroupId = cdk.Fn.importValue(key);
      return ec2.SecurityGroup.fromSecurityGroupId(this.stack, key, securityGroupId);
    });
  }

  /**
   * 通过 CloudFormation Output 获取 RDS Secret
   */
  public getDBSecretFromOutput() {
    const { appName, env } = this.context;
    const key = `${appName}-db-secret-name-${env}`;

    return this.getTryCache(key, () => {
      const dbSecretName = cdk.Fn.importValue(key);
      return rds.DatabaseSecret.fromSecretNameV2(this.stack, key, dbSecretName);
    });
  }

  public getPowertoolsLayer() {
    const { appName, region, env } = this.context;
    const key = `${appName}-powertolls-layer-${env}`;
    return this.getTryCache(key, () => {
      return lambda.LayerVersion.fromLayerVersionArn(
        this.stack,
        'PowertoolsLayer',
        `arn:aws:lambda:${region}:094274105915:layer:AWSLambdaPowertoolsTypeScriptV2:38`,
      );
    });
  }
}
