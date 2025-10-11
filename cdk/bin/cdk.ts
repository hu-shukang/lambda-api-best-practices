#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { App } from 'aws-cdk-lib';
import * as dotenv from 'dotenv';
import path from 'path';

import { APIStack } from '../lib/api-stack';
import { InfraStack } from '../lib/infra-stack';

const app = new App();
const env = app.node.tryGetContext('env');
dotenv.config({ path: path.join(__dirname, `../../env/.env.${env}`) });

const { FILE_ASSETS_BUCKET_NAME, API_NAME, NODE_ENV, ACCOUNT, REGION } = process.env;

const synthesizer = new cdk.CliCredentialsStackSynthesizer({
  fileAssetsBucketName: FILE_ASSETS_BUCKET_NAME,
  bucketPrefix: `cdk-${API_NAME}-${NODE_ENV}`,
  qualifier: `cdk-${API_NAME}-${NODE_ENV}`,
});

new InfraStack(app, `${API_NAME}-infra-stack-${NODE_ENV}`, {
  env: { account: ACCOUNT, region: REGION },
  synthesizer,
});

new APIStack(app, `${API_NAME}-api-stack-${NODE_ENV}`, {
  env: { account: ACCOUNT, region: REGION },
  synthesizer,
});
