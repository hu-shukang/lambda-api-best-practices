import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';

import { getContext } from '../bin/context';
import { RDSFactory } from './factory/rds.factory';
import { VPCFactory } from './factory/vpc.factory';

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    const env = this.node.tryGetContext('env') || 'it';
    const context = getContext(env);
    const { appName } = context;

    // 初始化 Factory
    const vpcFactory = VPCFactory.init(this);
    const rdsFactory = RDSFactory.init(this);

    const vpc = vpcFactory.createVpc({ natGateways: 0 });
    const publicSg = vpcFactory.createPublicSubnetSecurityGroup({ vpc, allowHttps: true });
    const privateSg = vpcFactory.createPrivateSubnetSecurityGroup({ vpc });
    const isolatedSg = vpcFactory.createIsolatedSubnetSecurityGroup({ vpc });

    vpcFactory.addIngressRule(privateSg, publicSg, ec2.Port.HTTPS);
    vpcFactory.addIngressRule(isolatedSg, privateSg, ec2.Port.HTTPS);

    // 创建 RDS
    const subnetGroupForDB = rdsFactory.createSubnetGroup(vpc);
    const dbSecret = rdsFactory.createSecret();
    rdsFactory.createRDSClusder({
      vpc: vpc,
      secret: dbSecret,
      securityGroup: isolatedSg,
      subnetGroup: subnetGroupForDB,
    });

    // VPC Outputs
    new cdk.CfnOutput(this, 'vpc-id', {
      value: vpc.vpcId,
      description: 'VPC ID',
      exportName: `${appName}-vpc-id-${env}`,
    });

    // Security Group Outputs
    new cdk.CfnOutput(this, 'public-sg-id', {
      value: publicSg.securityGroupId,
      description: 'Public Subnet Security Group ID',
      exportName: `${appName}-public-sg-id-${env}`,
    });

    new cdk.CfnOutput(this, 'private-sg-id', {
      value: privateSg.securityGroupId,
      description: 'Private Subnet Security Group ID',
      exportName: `${appName}-private-sg-id-${env}`,
    });

    new cdk.CfnOutput(this, 'isolated-sg-id', {
      value: isolatedSg.securityGroupId,
      description: 'Isolated Subnet Security Group ID',
      exportName: `${appName}-isolated-sg-id-${env}`,
    });

    // Subnet Outputs
    // Public Subnets
    new cdk.CfnOutput(this, 'public-subnet-a', {
      value: vpc.publicSubnets[0].subnetId,
      description: 'Public Subnet A ID',
      exportName: `${appName}-public-subnet-a-${env}`,
    });

    new cdk.CfnOutput(this, 'public-subnet-c', {
      value: vpc.publicSubnets[1].subnetId,
      description: 'Public Subnet C ID',
      exportName: `${appName}-public-subnet-c-${env}`,
    });

    // Private Subnets
    new cdk.CfnOutput(this, 'private-subnet-a', {
      value: vpc.privateSubnets[0].subnetId,
      description: 'Private Subnet A ID',
      exportName: `${appName}-private-subnet-a-${env}`,
    });

    new cdk.CfnOutput(this, 'private-subnet-c', {
      value: vpc.privateSubnets[1].subnetId,
      description: 'Private Subnet C ID',
      exportName: `${appName}-private-subnet-c-${env}`,
    });

    // Isolated Subnets
    new cdk.CfnOutput(this, 'isolated-subnet-a', {
      value: vpc.isolatedSubnets[0].subnetId,
      description: 'Isolated Subnet A ID',
      exportName: `${appName}-isolated-subnet-a-${env}`,
    });

    new cdk.CfnOutput(this, 'isolated-subnet-c', {
      value: vpc.isolatedSubnets[1].subnetId,
      description: 'Isolated Subnet C ID',
      exportName: `${appName}-isolated-subnet-c-${env}`,
    });

    new cdk.CfnOutput(this, 'db-secret-name', {
      value: dbSecret.secretName,
      description: 'secret name for RDS',
      exportName: `${appName}-db-secret-name-${env}`,
    });
  }
}
