/**
 * Global Banking Infrastructure - Entry Point
 *
 * This is the main entry point for the Pulumi program.
 * It instantiates the TapStack component with configuration from Pulumi config.
 */
import * as pulumi from '@pulumi/pulumi';
import { TapStack } from './tap-stack';

// Get configuration
const config = new pulumi.Config();
const awsConfig = new pulumi.Config('aws');

// Configuration values
const environmentSuffix = config.get('environmentSuffix') || 'dev';
const enableMultiRegion = config.getBoolean('enableMultiRegion') ?? false;
const enablePciCompliance = config.getBoolean('enablePciCompliance') ?? true;
const vpcCidr = config.get('vpcCidr') || '10.29.0.0/16';
const domainName = config.get('domainName');

// Region configuration
const primaryRegion = awsConfig.get('region') || 'us-east-1';
const replicaRegions = config.getObject<string[]>('replicaRegions') || [
  'eu-west-1',
  'ap-southeast-1',
];

// Create the main stack
const stack = new TapStack('global-banking', {
  environmentSuffix,
  regions: {
    primary: primaryRegion,
    replicas: enableMultiRegion ? replicaRegions : [],
  },
  vpcCidr,
  enablePciCompliance,
  enableMultiRegion,
  domainName,
  tags: {
    Project: 'GlobalBankingPlatform',
    Environment: environmentSuffix,
    ManagedBy: 'Pulumi',
  },
});

// Export outputs
export const primaryVpcId = stack.primaryVpcId;
export const privateSubnetIds = stack.privateSubnetIds;
export const publicSubnetIds = stack.publicSubnetIds;
export const transitGatewayId = stack.transitGatewayId;

export const kmsKeyId = stack.kmsKeyId;
export const kmsKeyArn = stack.kmsKeyArn;
export const cognitoUserPoolId = stack.cognitoUserPoolId;

export const auroraClusterEndpoint = stack.auroraClusterEndpoint;
export const auroraReaderEndpoint = stack.auroraReaderEndpoint;
export const dynamoDbTableName = stack.dynamoDbTableName;
export const elastiCacheEndpoint = stack.elastiCacheEndpoint;

export const ecsClusterArn = stack.ecsClusterArn;
export const ecsClusterName = stack.ecsClusterName;
export const appMeshName = stack.appMeshName;

export const apiGatewayUrl = stack.apiGatewayUrl;
export const loadBalancerDns = stack.loadBalancerDns;
export const globalAcceleratorDns = stack.globalAcceleratorDns;

export const transactionBucketName = stack.transactionBucketName;
export const archiveBucketName = stack.archiveBucketName;

export const transactionQueueUrl = stack.transactionQueueUrl;
export const kinesisStreamName = stack.kinesisStreamName;

export const dashboardUrl = stack.dashboardUrl;
export const snsTopicArn = stack.snsTopicArn;
