import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as rds from 'aws-cdk-lib/aws-rds';
import * as secretsmanager from 'aws-cdk-lib/aws-secretsmanager';

import { CommonFactory } from './common.factory';

export class DBFactory extends CommonFactory {
  private constructor(stack: cdk.Stack) {
    super(stack);
  }

  static init(stack: cdk.Stack) {
    return new DBFactory(stack);
  }

  public createSecret() {
    const { API_NAME, NODE_ENV } = process.env;
    const secretName = `${API_NAME}-rds-secret-${NODE_ENV}`;
    return new secretsmanager.Secret(this.stack, secretName, {
      secretName: secretName,
      generateSecretString: {
        secretStringTemplate: JSON.stringify({ username: 'postgres' }),
        generateStringKey: 'password',
        passwordLength: 10, // 生成密码的长度
        excludeCharacters: '"@/$&:{}()[]+*=^-|', // 密码中排除的特殊字符
      },
    });
  }

  public createSubnetGroup(vpc: ec2.IVpc) {
    const { API_NAME, NODE_ENV } = process.env;
    return new rds.SubnetGroup(this.stack, `${API_NAME}-rds-sg-${NODE_ENV}`, {
      vpc: vpc,
      vpcSubnets: { subnetType: ec2.SubnetType.PRIVATE_ISOLATED },
      description: 'Subnet group for RDS',
    });
  }

  public createRDSClusder(props: {
    vpc: ec2.IVpc;
    secret: secretsmanager.ISecret;
    subnetGroup: rds.ISubnetGroup;
    securityGroup: ec2.ISecurityGroup;
  }) {
    const { API_NAME, NODE_ENV, DB_NAME } = process.env;
    const { vpc, secret, subnetGroup, securityGroup } = props;
    const clusterIdentifier = `${API_NAME}-db-cluster-${NODE_ENV}`;
    return new rds.DatabaseCluster(this.stack, clusterIdentifier, {
      engine: rds.DatabaseClusterEngine.auroraPostgres({ version: rds.AuroraPostgresEngineVersion.VER_17_5 }),
      clusterIdentifier: clusterIdentifier,
      defaultDatabaseName: DB_NAME,
      vpc: vpc,
      vpcSubnets: vpc.selectSubnets({ subnetType: ec2.SubnetType.PRIVATE_ISOLATED }),
      serverlessV2MinCapacity: 0.5,
      serverlessV2MaxCapacity: 64,
      backup: { retention: cdk.Duration.days(7) }, // 备份保留 7 天
      credentials: rds.Credentials.fromSecret(secret),
      subnetGroup: subnetGroup,
      securityGroups: [securityGroup],
      storageEncrypted: true, // 开启加密
      writer: rds.ClusterInstance.serverlessV2(`db-instance-1`, {
        autoMinorVersionUpgrade: false,
        instanceIdentifier: `db-instance-1`,
        enablePerformanceInsights: false,
        publiclyAccessible: false,
      }),
      readers: [
        rds.ClusterInstance.serverlessV2(`db-instance-2`, {
          autoMinorVersionUpgrade: false,
          instanceIdentifier: `db-instance-2`,
          enablePerformanceInsights: false,
          publiclyAccessible: false,
        }),
      ],
    });
  }
}
