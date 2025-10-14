export const APP_NAME = 'la';
export const ACCOUNT = '471112651100';
export const REGION = 'ap-northeast-1';
export const DB_NAME = 'ladb';
export const AVAILABILITY_ZONES = {
  A: 'ap-northeast-1a',
  C: 'ap-northeast-1c',
};

export type Env = 'it' | 'prod';

export type CommonContext = {
  account: string;
  region: string;
  appName: string;
  dbName: string;
  lambdaAccessRoleArn: string;
  fileAssetsBucketArn: string;
};

export type Context = {
  env: string;
  suffix: string;
} & CommonContext;

const commonContext: CommonContext = {
  account: ACCOUNT,
  appName: APP_NAME,
  region: REGION,
  dbName: DB_NAME,
  fileAssetsBucketArn: 'hsk-work',
  lambdaAccessRoleArn: `arn:aws:iam::${ACCOUNT}:role/LambdaAccessRole`,
};

const itContext: Context = {
  ...commonContext,
  env: 'it',
  suffix: '-it',
};

const prodContext: Context = {
  ...commonContext,
  env: 'prod',
  suffix: '-prod',
};

export const contexts: Record<Env, Context> = {
  it: itContext,
  prod: prodContext,
};

export function getContext(env: Env): Context {
  const context = contexts[env];
  if (!context) {
    throw new Error(`Unknown environment: ${env}`);
  }
  return context;
}
