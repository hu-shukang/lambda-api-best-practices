import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import { Construct } from 'constructs';

import { DBFactory } from './factory/db.factory';
import { VpcFactory } from './factory/vpc.factory';

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);
    const { API_NAME, NODE_ENV } = process.env;

    // 初始化 Factory
    const vpcFactory = VpcFactory.init(this);
    const dbFactory = DBFactory.init(this);

    const vpc = vpcFactory.createVpc({ natGateways: 0 });
    const publicSg = vpcFactory.createPublicSubnetSecurityGroup({ vpc, allowHttps: true });
    const privateSg = vpcFactory.createPrivateSubnetSecurityGroup({ vpc });
    const isolatedSg = vpcFactory.createIsolatedSubnetSecurityGroup({ vpc });

    vpcFactory.addIngressRule(privateSg, publicSg, ec2.Port.HTTPS);
    vpcFactory.addIngressRule(isolatedSg, privateSg, ec2.Port.HTTPS);

    // 创建 RDS
    const subnetGroupForDB = dbFactory.createSubnetGroup(vpc);
    const dbSecret = dbFactory.createSecret();
    dbFactory.createRDSClusder({
      vpc: vpc,
      secret: dbSecret,
      securityGroup: isolatedSg,
      subnetGroup: subnetGroupForDB,
    });

    // VPC Outputs
    new cdk.CfnOutput(this, 'vpc-id', {
      value: vpc.vpcId,
      description: 'VPC ID',
      exportName: `${API_NAME}-vpc-id-${NODE_ENV}`,
    });

    // Security Group Outputs
    new cdk.CfnOutput(this, 'public-sg-id', {
      value: publicSg.securityGroupId,
      description: 'Public Subnet Security Group ID',
      exportName: `${API_NAME}-public-sg-id-${NODE_ENV}`,
    });

    new cdk.CfnOutput(this, 'private-sg-id', {
      value: privateSg.securityGroupId,
      description: 'Private Subnet Security Group ID',
      exportName: `${API_NAME}-private-sg-id-${NODE_ENV}`,
    });

    new cdk.CfnOutput(this, 'isolated-sg-id', {
      value: isolatedSg.securityGroupId,
      description: 'Isolated Subnet Security Group ID',
      exportName: `${API_NAME}-isolated-sg-id-${NODE_ENV}`,
    });
  }
}
