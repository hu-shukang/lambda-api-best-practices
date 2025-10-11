import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';

import { CommonFactory } from './common.factory';

export class VpcFactory extends CommonFactory {
  private constructor(stack: cdk.Stack) {
    super(stack);
  }

  static init(stack: cdk.Stack) {
    return new VpcFactory(stack);
  }

  /**
   * 创建 VPC
   */
  public createVpc(props?: {
    vpcName?: string;
    cidr?: string;
    maxAzs?: number;
    natGateways?: number;
    enableDnsHostnames?: boolean;
    enableDnsSupport?: boolean;
  }) {
    const { API_NAME, NODE_ENV } = process.env;
    const {
      vpcName = `${API_NAME}-vpc-${NODE_ENV}`,
      cidr = '10.0.0.0/16',
      maxAzs = 2,
      natGateways = 1,
      enableDnsHostnames = true,
      enableDnsSupport = true,
    } = props || {};

    return new ec2.Vpc(this.stack, vpcName, {
      vpcName,
      ipAddresses: ec2.IpAddresses.cidr(cidr),
      maxAzs,
      natGateways,
      enableDnsHostnames,
      enableDnsSupport,
      subnetConfiguration: [
        {
          cidrMask: 24,
          name: `${API_NAME}-public-${NODE_ENV}`,
          subnetType: ec2.SubnetType.PUBLIC,
        },
        {
          cidrMask: 24,
          name: `${API_NAME}-private-${NODE_ENV}`,
          subnetType: ec2.SubnetType.PRIVATE_WITH_EGRESS,
        },
        {
          cidrMask: 24,
          name: `${API_NAME}-isolated-${NODE_ENV}`,
          subnetType: ec2.SubnetType.PRIVATE_ISOLATED,
        },
      ],
    });
  }

  /**
   * 创建 Public Subnet Security Group
   */
  public createPublicSubnetSecurityGroup(props: {
    vpc: ec2.IVpc;
    securityGroupName?: string;
    allowHttp?: boolean;
    allowHttps?: boolean;
  }) {
    const {
      vpc,
      securityGroupName = `${process.env.API_NAME}-public-sg-${process.env.NODE_ENV}`,
      allowHttp = true,
      allowHttps = true,
    } = props;

    const sg = new ec2.SecurityGroup(this.stack, securityGroupName, {
      vpc,
      securityGroupName,
      description: 'Security group for public subnets',
      allowAllOutbound: true,
    });

    if (allowHttp) {
      sg.addIngressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(80), 'Allow HTTP from internet');
    }

    if (allowHttps) {
      sg.addIngressRule(ec2.Peer.anyIpv4(), ec2.Port.tcp(443), 'Allow HTTPS from internet');
    }

    return sg;
  }

  /**
   * 创建 Private Subnet Security Group
   */
  public createPrivateSubnetSecurityGroup(props: {
    vpc: ec2.IVpc;
    securityGroupName?: string;
    allowFromPublicSg?: ec2.ISecurityGroup;
  }) {
    const {
      vpc,
      securityGroupName = `${process.env.API_NAME}-private-sg-${process.env.NODE_ENV}`,
      allowFromPublicSg,
    } = props;

    const sg = new ec2.SecurityGroup(this.stack, securityGroupName, {
      vpc,
      securityGroupName,
      description: 'Security group for private subnets',
      allowAllOutbound: true,
    });

    if (allowFromPublicSg) {
      sg.addIngressRule(allowFromPublicSg, ec2.Port.allTraffic(), 'Allow all traffic from public subnet');
    }

    return sg;
  }

  /**
   * 创建 Isolated Subnet Security Group
   */
  public createIsolatedSubnetSecurityGroup(props: {
    vpc: ec2.IVpc;
    securityGroupName?: string;
    allowFromPrivateSg?: ec2.ISecurityGroup;
    allowPostgres?: boolean;
    allowMysql?: boolean;
  }) {
    const {
      vpc,
      securityGroupName = `${process.env.API_NAME}-isolated-sg-${process.env.NODE_ENV}`,
      allowFromPrivateSg,
      allowPostgres = true,
      allowMysql = false,
    } = props;

    const sg = new ec2.SecurityGroup(this.stack, securityGroupName, {
      vpc,
      securityGroupName,
      description: 'Security group for isolated subnets',
      allowAllOutbound: false,
    });

    if (allowFromPrivateSg) {
      if (allowPostgres) {
        sg.addIngressRule(allowFromPrivateSg, ec2.Port.tcp(5432), 'Allow PostgreSQL from private subnet');
      }

      if (allowMysql) {
        sg.addIngressRule(allowFromPrivateSg, ec2.Port.tcp(3306), 'Allow MySQL from private subnet');
      }
    }

    return sg;
  }

  /**
   * 添加入站规则
   */
  public addIngressRule(
    securityGroup: ec2.ISecurityGroup,
    peer: ec2.IPeer,
    connection: ec2.Port,
    description?: string,
  ) {
    securityGroup.addIngressRule(peer, connection, description);
    return securityGroup;
  }

  /**
   * 添加出站规则
   */
  public addEgressRule(securityGroup: ec2.ISecurityGroup, peer: ec2.IPeer, connection: ec2.Port, description?: string) {
    securityGroup.addEgressRule(peer, connection, description);
    return securityGroup;
  }
}
