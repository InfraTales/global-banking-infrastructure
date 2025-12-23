/**
 * TapStack - Main Pulumi ComponentResource
 *
 * Orchestrates multi-region, PCI-DSS compliant infrastructure for the
 * Global Banking Platform.
 *
 * This file contains the main stack definition. Individual constructs
 * are in the constructs/ directory.
 */
import * as pulumi from '@pulumi/pulumi';

export interface TapStackArgs {
  environmentSuffix?: string;
  regions?: {
    primary: string;
    replicas: string[];
  };
  vpcCidr?: string;
  enablePciCompliance?: boolean;
  enableMultiRegion?: boolean;
  tags?: pulumi.Input<{ [key: string]: string }>;
  domainName?: string;
  enableFraudDetection?: boolean;
  lambdaRuntime?: string;
}

export class TapStack extends pulumi.ComponentResource {
  // Network outputs
  public readonly primaryVpcId: pulumi.Output<string>;
  public readonly privateSubnetIds: pulumi.Output<string[]>;
  public readonly publicSubnetIds: pulumi.Output<string[]>;
  public readonly transitGatewayId: pulumi.Output<string>;

  // Security outputs
  public readonly kmsKeyId: pulumi.Output<string>;
  public readonly kmsKeyArn: pulumi.Output<string>;
  public readonly cognitoUserPoolId: pulumi.Output<string>;

  // Database outputs
  public readonly auroraClusterEndpoint: pulumi.Output<string>;
  public readonly auroraReaderEndpoint: pulumi.Output<string>;
  public readonly dynamoDbTableName: pulumi.Output<string>;
  public readonly elastiCacheEndpoint: pulumi.Output<string>;

  // Compute outputs
  public readonly ecsClusterArn: pulumi.Output<string>;
  public readonly ecsClusterName: pulumi.Output<string>;
  public readonly appMeshName: pulumi.Output<string>;

  // API outputs
  public readonly apiGatewayUrl: pulumi.Output<string>;
  public readonly loadBalancerDns: pulumi.Output<string>;
  public readonly globalAcceleratorDns: pulumi.Output<string>;

  // Storage outputs
  public readonly transactionBucketName: pulumi.Output<string>;
  public readonly archiveBucketName: pulumi.Output<string>;

  // Messaging outputs
  public readonly transactionQueueUrl: pulumi.Output<string>;
  public readonly kinesisStreamName: pulumi.Output<string>;

  // Monitoring outputs
  public readonly dashboardUrl: pulumi.Output<string>;
  public readonly snsTopicArn: pulumi.Output<string>;

  constructor(name: string, args: TapStackArgs, opts?: pulumi.ResourceOptions) {
    super('infratales:banking:TapStack', name, args, opts);

    const env = args.environmentSuffix || 'dev';

    // TODO: Import and instantiate sub-stacks
    // See constructs/ directory for implementation
    //
    // const network = new NetworkStack(`${name}-network`, { ... }, { parent: this });
    // const security = new SecurityStack(`${name}-security`, { ... }, { parent: this });
    // const database = new DatabaseStack(`${name}-database`, { ... }, { parent: this });
    // const compute = new ComputeStack(`${name}-compute`, { ... }, { parent: this });
    // const api = new ApiStack(`${name}-api`, { ... }, { parent: this });
    // const messaging = new MessagingStack(`${name}-messaging`, { ... }, { parent: this });
    // const storage = new StorageStack(`${name}-storage`, { ... }, { parent: this });
    // const monitoring = new MonitoringStack(`${name}-monitoring`, { ... }, { parent: this });
    // const compliance = new ComplianceStack(`${name}-compliance`, { ... }, { parent: this });

    // Placeholder outputs - replace with actual stack outputs
    this.primaryVpcId = pulumi.output(`vpc-${env}-placeholder`);
    this.privateSubnetIds = pulumi.output([`subnet-private-${env}`]);
    this.publicSubnetIds = pulumi.output([`subnet-public-${env}`]);
    this.transitGatewayId = pulumi.output(`tgw-${env}-placeholder`);

    this.kmsKeyId = pulumi.output(`key-${env}-placeholder`);
    this.kmsKeyArn = pulumi.output(`arn:aws:kms:us-east-1:123456789:key/${env}`);
    this.cognitoUserPoolId = pulumi.output(`pool-${env}-placeholder`);

    this.auroraClusterEndpoint = pulumi.output(
      `global-banking-${env}.cluster.us-east-1.rds.amazonaws.com`
    );
    this.auroraReaderEndpoint = pulumi.output(
      `global-banking-${env}.cluster-ro.us-east-1.rds.amazonaws.com`
    );
    this.dynamoDbTableName = pulumi.output(`global-banking-sessions-${env}`);
    this.elastiCacheEndpoint = pulumi.output(
      `global-banking-${env}.cache.amazonaws.com`
    );

    this.ecsClusterArn = pulumi.output(
      `arn:aws:ecs:us-east-1:123456789:cluster/global-banking-${env}`
    );
    this.ecsClusterName = pulumi.output(`global-banking-${env}`);
    this.appMeshName = pulumi.output(`global-banking-mesh-${env}`);

    this.apiGatewayUrl = pulumi.output(
      `https://api-${env}.execute-api.us-east-1.amazonaws.com/prod`
    );
    this.loadBalancerDns = pulumi.output(
      `global-banking-${env}-alb.us-east-1.elb.amazonaws.com`
    );
    this.globalAcceleratorDns = pulumi.output(
      `global-banking-${env}.awsglobalaccelerator.com`
    );

    this.transactionBucketName = pulumi.output(
      `global-banking-transactions-${env}`
    );
    this.archiveBucketName = pulumi.output(`global-banking-archive-${env}`);

    this.transactionQueueUrl = pulumi.output(
      `https://sqs.us-east-1.amazonaws.com/123456789/transactions-${env}.fifo`
    );
    this.kinesisStreamName = pulumi.output(`global-banking-events-${env}`);

    this.dashboardUrl = pulumi.output(
      `https://console.aws.amazon.com/cloudwatch/home?region=us-east-1#dashboards:name=global-banking-${env}`
    );
    this.snsTopicArn = pulumi.output(
      `arn:aws:sns:us-east-1:123456789:global-banking-alerts-${env}`
    );

    this.registerOutputs({
      primaryVpcId: this.primaryVpcId,
      ecsClusterName: this.ecsClusterName,
      auroraClusterEndpoint: this.auroraClusterEndpoint,
      apiGatewayUrl: this.apiGatewayUrl,
    });
  }
}
