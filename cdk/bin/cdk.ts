#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { App } from 'aws-cdk-lib';

import { APIStack } from '../lib/api.stack';
import { InfraStack } from '../lib/infra.stack';
import { getContext } from './context';

const app = new App();
const env = app.node.tryGetContext('env') || 'it';
const context = getContext(env);

const { fileAssetsBucketArn, appName, account, region } = context;

const synthesizer = new cdk.CliCredentialsStackSynthesizer({
  fileAssetsBucketName: fileAssetsBucketArn,
  bucketPrefix: `cdk-${appName}-${env}`,
  qualifier: `cdk-${appName}-${env}`,
});

new InfraStack(app, `${appName}-infra-stack-${env}`, {
  env: { account: account, region: region },
  synthesizer,
});

new APIStack(app, `${appName}-api-stack-${env}`, {
  env: { account: account, region: region },
  synthesizer,
});
