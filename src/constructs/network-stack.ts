/**
 * NetworkStack - VPC, Subnets, Gateways, and Connectivity
 *
 * Creates the foundational network infrastructure for the banking platform.
 */
import * as pulumi from '@pulumi/pulumi';

export interface NetworkStackArgs {
  environmentSuffix: string;
  vpcCidr: string;
  enableTransitGateway: boolean;
  tags: { [key: string]: string };
}

export class NetworkStack extends pulumi.ComponentResource {
  public readonly vpcId: pulumi.Output<string>;
  public readonly publicSubnetIds: pulumi.Output<string[]>;
  public readonly privateSubnetIds: pulumi.Output<string[]>;
  public readonly databaseSubnetIds: pulumi.Output<string[]>;
  public readonly transitGatewayId: pulumi.Output<string>;

  constructor(
    name: string,
    args: NetworkStackArgs,
    opts?: pulumi.ComponentResourceOptions
  ) {
    super('infratales:banking:NetworkStack', name, args, opts);

    // TODO: Implement VPC, subnets, gateways, route tables, VPC endpoints
    // See /archive/pulumi-ts/Pr4877/lib/global-banking/network-stack.ts for reference

    this.vpcId = pulumi.output(`vpc-${args.environmentSuffix}-placeholder`);
    this.publicSubnetIds = pulumi.output([]);
    this.privateSubnetIds = pulumi.output([]);
    this.databaseSubnetIds = pulumi.output([]);
    this.transitGatewayId = pulumi.output('');

    this.registerOutputs({
      vpcId: this.vpcId,
      publicSubnetIds: this.publicSubnetIds,
      privateSubnetIds: this.privateSubnetIds,
    });
  }
}
