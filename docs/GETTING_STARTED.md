# Getting Started Guide

> Step-by-step guide to deploy the Global Banking Infrastructure.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Detailed Setup](#detailed-setup)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Verification](#verification)
- [Next Steps](#next-steps)

---

## Prerequisites

### Required Tools

| Tool       | Version | Installation                                                    |
| ---------- | ------- | --------------------------------------------------------------- |
| Node.js    | 18+     | [nodejs.org](https://nodejs.org)                                |
| Pulumi CLI | 3.0+    | [pulumi.com/docs/install](https://www.pulumi.com/docs/install/) |
| AWS CLI    | 2.0+    | [aws.amazon.com/cli](https://aws.amazon.com/cli/)               |

### AWS Account Requirements

- Admin access (or specific IAM permissions)
- Service quotas for: VPCs, NAT Gateways, ECS, Aurora, etc.
- Regions enabled: us-east-1, eu-west-1 (for multi-region)

### Verify Prerequisites

```bash
# Check Node.js
node --version  # Should be 18+

# Check Pulumi
pulumi version  # Should be 3.0+

# Check AWS CLI
aws --version   # Should be 2.0+

# Check AWS credentials
aws sts get-caller-identity
```

---

## Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/InfraTales/global-banking-infrastructure.git
cd global-banking-infrastructure

# 2. Install dependencies
npm install

# 3. Login to Pulumi
pulumi login

# 4. Create a new stack
pulumi stack init dev

# 5. Configure AWS region
pulumi config set aws:region us-east-1

# 6. Deploy (single region, development mode)
pulumi up
```

**Estimated time**: 15-20 minutes for initial deployment.

---

## Detailed Setup

### Step 1: Clone and Install

```bash
# Clone the repository
git clone https://github.com/InfraTales/global-banking-infrastructure.git
cd global-banking-infrastructure

# Install Node.js dependencies
npm install

# Verify installation
npm run build
```

### Step 2: Configure Pulumi

```bash
# Login to Pulumi (choose one)
pulumi login                    # Pulumi Cloud (recommended)
pulumi login --local            # Local state
pulumi login s3://my-bucket     # S3 backend

# Create a stack for your environment
pulumi stack init dev           # Development
pulumi stack init staging       # Staging
pulumi stack init prod          # Production
```

### Step 3: Configure AWS

```bash
# Set AWS region
pulumi config set aws:region us-east-1

# Set environment suffix
pulumi config set environmentSuffix dev

# Set VPC CIDR (optional, default: 10.29.0.0/16)
pulumi config set vpcCidr 10.29.0.0/16
```

### Step 4: Configure Secrets

```bash
# Set database password (encrypted)
pulumi config set --secret dbPassword 'YourSecurePassword123!'

# Set API key (encrypted)
pulumi config set --secret apiKey 'your-api-key'
```

---

## Configuration

### Required Configuration

| Key                 | Description        | Example                  |
| ------------------- | ------------------ | ------------------------ |
| `aws:region`        | Primary AWS region | `us-east-1`              |
| `environmentSuffix` | Environment name   | `dev`, `staging`, `prod` |

### Optional Configuration

| Key                   | Default        | Description                    |
| --------------------- | -------------- | ------------------------------ |
| `vpcCidr`             | `10.29.0.0/16` | VPC CIDR block                 |
| `enableMultiRegion`   | `false`        | Enable multi-region deployment |
| `enablePciCompliance` | `true`         | Enable PCI-DSS controls        |
| `domainName`          | -              | Custom domain for certificates |
| `replicaRegions`      | `[]`           | List of replica regions        |

### Environment-Specific Configurations

#### Development

```bash
pulumi config set environmentSuffix dev
pulumi config set enableMultiRegion false
pulumi config set enablePciCompliance false
```

#### Staging

```bash
pulumi config set environmentSuffix staging
pulumi config set enableMultiRegion false
pulumi config set enablePciCompliance true
```

#### Production

```bash
pulumi config set environmentSuffix prod
pulumi config set enableMultiRegion true
pulumi config set enablePciCompliance true
pulumi config set replicaRegions '["eu-west-1", "ap-southeast-1"]'
```

---

## Deployment

### Preview Changes

Always preview before deploying:

```bash
pulumi preview
```

This shows:

- Resources to be created
- Resources to be updated
- Resources to be deleted

### Deploy

```bash
# Interactive deployment (recommended)
pulumi up

# Non-interactive deployment (CI/CD)
pulumi up --yes
```

### Deployment Order

Resources are deployed in this order:

1. **Network Stack** (~3 min) - VPC, subnets, gateways
2. **Security Stack** (~2 min) - KMS, Cognito, WAF
3. **Storage Stack** (~1 min) - S3 buckets
4. **Database Stack** (~10 min) - Aurora, DynamoDB, ElastiCache
5. **Messaging Stack** (~1 min) - SQS, Kinesis, EventBridge
6. **Compute Stack** (~5 min) - ECS, App Mesh
7. **API Stack** (~3 min) - API Gateway, ALB, Lambda
8. **Monitoring Stack** (~1 min) - CloudWatch, SNS
9. **Compliance Stack** (~2 min) - CloudTrail, Config, GuardDuty

**Total time**: ~25-30 minutes for full deployment

### Using the Deploy Script

```bash
# Make script executable
chmod +x scripts/deploy.sh

# Deploy
./scripts/deploy.sh dev
```

---

## Verification

### Check Stack Outputs

```bash
pulumi stack output
```

Expected outputs:

```
apiGatewayUrl        : https://abc123.execute-api.us-east-1.amazonaws.com/prod
auroraClusterEndpoint: global-banking-dev.cluster-xxx.us-east-1.rds.amazonaws.com
ecsClusterName       : global-banking-dev
loadBalancerDns      : global-banking-dev-alb-xxx.us-east-1.elb.amazonaws.com
```

### Verify Resources

```bash
# Check ECS cluster
aws ecs list-clusters

# Check Aurora cluster
aws rds describe-db-clusters --query 'DBClusters[*].DBClusterIdentifier'

# Check VPC
aws ec2 describe-vpcs --filters "Name=tag:Name,Values=*global-banking*"
```

### Health Checks

```bash
# Check API Gateway
curl -s $(pulumi stack output apiGatewayUrl)/health | jq

# Check ALB
curl -s http://$(pulumi stack output loadBalancerDns)/health
```

---

## Next Steps

### 1. Configure DNS (Optional)

If you have a custom domain:

```bash
pulumi config set domainName banking.example.com
pulumi up
```

Then create a CNAME record pointing to the ALB or Global Accelerator.

### 2. Set Up Monitoring

1. Open CloudWatch console
2. Navigate to Dashboards
3. Find `global-banking-{env}` dashboard
4. Configure SNS subscriptions for alerts

### 3. Configure CI/CD

See `.github/workflows/` for GitHub Actions examples.

### 4. Review Security

1. Review IAM policies
2. Enable MFA for console users
3. Configure VPN for database access
4. Review security group rules

### 5. Load Testing

Before production:

```bash
# Install k6
brew install k6

# Run load test
k6 run scripts/load-test.js
```

---

## Troubleshooting

### Common Issues

#### "Resource limit exceeded"

```
Error: You have exceeded the limit for VPCs
```

**Solution**: Request a quota increase or delete unused VPCs.

#### "Access denied"

```
Error: User is not authorized to perform: ecs:CreateCluster
```

**Solution**: Ensure your IAM user/role has the required permissions.

#### "Timeout waiting for resource"

```
Error: Timeout waiting for Aurora cluster to become available
```

**Solution**: Aurora can take 10-15 minutes. Wait and retry.

### Getting Help

1. Check [docs/troubleshooting.md](troubleshooting.md)
2. Open an [issue](https://github.com/InfraTales/global-banking-infrastructure/issues)
3. Review [Pulumi troubleshooting](https://www.pulumi.com/docs/troubleshooting/)

---

## Cleanup

To destroy all resources:

```bash
# Preview destruction
pulumi destroy --preview

# Destroy (interactive)
pulumi destroy

# Destroy (non-interactive)
pulumi destroy --yes
```

**Warning**: This deletes all resources including databases. Ensure you have backups.
