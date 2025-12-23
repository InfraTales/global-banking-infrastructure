# Component Documentation

> Detailed documentation for each infrastructure component in the Global Banking Platform.

## Table of Contents

- [Network Stack](#network-stack)
- [Security Stack](#security-stack)
- [Database Stack](#database-stack)
- [Compute Stack](#compute-stack)
- [API Stack](#api-stack)
- [Messaging Stack](#messaging-stack)
- [Storage Stack](#storage-stack)
- [Monitoring Stack](#monitoring-stack)
- [Compliance Stack](#compliance-stack)

---

## Network Stack

**File**: `src/constructs/network-stack.ts`

### Purpose

Creates the foundational network infrastructure including VPC, subnets, gateways, and connectivity.

### Resources Created

| Resource         | Count | Description                           |
| ---------------- | ----- | ------------------------------------- |
| VPC              | 1     | Main VPC with DNS support             |
| Public Subnets   | 3     | One per AZ, for ALB and NAT           |
| Private Subnets  | 3     | One per AZ, for ECS tasks             |
| Database Subnets | 3     | One per AZ, for Aurora                |
| Internet Gateway | 1     | Internet access for public subnets    |
| NAT Gateway      | 1     | Outbound internet for private subnets |
| Route Tables     | 4     | Public, private, database, TGW        |
| VPC Endpoints    | 9     | AWS service access                    |
| Transit Gateway  | 1     | Multi-region connectivity (optional)  |

### Configuration

```typescript
interface NetworkStackArgs {
  vpcCidr: string; // e.g., "10.29.0.0/16"
  enableTransitGateway: boolean; // Enable multi-region
  azCount: number; // Number of AZs (default: 3)
}
```

### Outputs

| Output            | Type     | Description                     |
| ----------------- | -------- | ------------------------------- |
| vpcId             | string   | VPC ID                          |
| publicSubnetIds   | string[] | Public subnet IDs               |
| privateSubnetIds  | string[] | Private subnet IDs              |
| databaseSubnetIds | string[] | Database subnet IDs             |
| transitGatewayId  | string   | Transit Gateway ID (if enabled) |

### Trade-offs

| Decision           | Pro                            | Con                     |
| ------------------ | ------------------------------ | ----------------------- |
| Single NAT Gateway | Lower cost (~$100/month saved) | Single point of failure |
| 3 AZs              | High availability              | Higher cost             |
| VPC Endpoints      | No NAT costs for AWS traffic   | $7/month per endpoint   |

---

## Security Stack

**File**: `src/constructs/security-stack.ts`

### Purpose

Manages encryption keys, secrets, authentication, and web application firewall.

### Resources Created

| Resource              | Description                        |
| --------------------- | ---------------------------------- |
| KMS Key               | Customer-managed key with rotation |
| Secrets Manager (DB)  | Database credentials               |
| Secrets Manager (API) | API keys and tokens                |
| Cognito User Pool     | User authentication                |
| Cognito Identity Pool | Federated identities               |
| WAF Web ACL           | Rate limiting and managed rules    |
| ACM Certificate       | TLS certificate for domain         |

### Configuration

```typescript
interface SecurityStackArgs {
  domainName?: string; // For ACM certificate
  enableMfa: boolean; // Require MFA for users
  wafRateLimit: number; // Requests per 5 minutes
}
```

### KMS Key Policy

The KMS key allows access from:

- Root account (for administration)
- CloudWatch Logs (for log encryption)
- Secrets Manager (for secret encryption)
- Aurora (for database encryption)
- S3 (for bucket encryption)

### WAF Rules

| Rule             | Priority | Action                   |
| ---------------- | -------- | ------------------------ |
| Rate Limit       | 1        | Block > 2000 req/5min    |
| AWS Common Rules | 2        | Block known bad patterns |
| SQL Injection    | 3        | Block SQLi attempts      |
| Known Bad Inputs | 4        | Block malicious payloads |

### Outputs

| Output            | Type   | Description          |
| ----------------- | ------ | -------------------- |
| kmsKeyId          | string | KMS key ID           |
| kmsKeyArn         | string | KMS key ARN          |
| cognitoUserPoolId | string | Cognito User Pool ID |
| wafWebAclArn      | string | WAF Web ACL ARN      |

---

## Database Stack

**File**: `src/constructs/database-stack.ts`

### Purpose

Deploys Aurora Global Database, DynamoDB Global Tables, and ElastiCache Redis.

### Resources Created

| Resource                 | Description                |
| ------------------------ | -------------------------- |
| Aurora Global Cluster    | Cross-region PostgreSQL    |
| Aurora Cluster (Primary) | Writer in primary region   |
| Aurora Cluster (Replica) | Reader in secondary region |
| Aurora Instances         | Serverless v2 instances    |
| DynamoDB Table           | Session management         |
| ElastiCache Cluster      | Redis for caching          |
| ElastiCache Global       | Cross-region replication   |

### Configuration

```typescript
interface DatabaseStackArgs {
  enableGlobalDatabase: boolean; // Enable cross-region
  minAcu: number; // Min Aurora capacity (0.5-128)
  maxAcu: number; // Max Aurora capacity (0.5-128)
  backupRetentionDays: number; // Backup retention (1-35)
}
```

### Aurora Settings

| Setting              | Value             | Rationale                     |
| -------------------- | ----------------- | ----------------------------- |
| Engine               | aurora-postgresql | Best PostgreSQL compatibility |
| Version              | 15.4              | Latest stable                 |
| Storage Encryption   | Yes               | PCI-DSS requirement           |
| Performance Insights | Yes               | Query analysis                |
| Enhanced Monitoring  | Yes               | OS-level metrics              |

### DynamoDB Settings

| Setting                | Value              | Rationale         |
| ---------------------- | ------------------ | ----------------- |
| Billing Mode           | PAY_PER_REQUEST    | Variable workload |
| Point-in-Time Recovery | Yes                | Data protection   |
| Encryption             | AWS_OWNED          | Cost optimization |
| Stream                 | NEW_AND_OLD_IMAGES | Change tracking   |

### Outputs

| Output                | Type   | Description         |
| --------------------- | ------ | ------------------- |
| auroraClusterEndpoint | string | Writer endpoint     |
| auroraReaderEndpoint  | string | Reader endpoint     |
| dynamoDbTableName     | string | DynamoDB table name |
| elastiCacheEndpoint   | string | Redis endpoint      |

---

## Compute Stack

**File**: `src/constructs/compute-stack.ts`

### Purpose

Deploys ECS Fargate cluster with App Mesh service mesh for microservices.

### Resources Created

| Resource         | Description                             |
| ---------------- | --------------------------------------- |
| ECS Cluster      | Fargate cluster with Container Insights |
| App Mesh         | Service mesh for mTLS                   |
| Virtual Gateway  | Ingress for external traffic            |
| Virtual Services | Service discovery                       |
| Task Definitions | Container configurations                |
| ECS Services     | Running services with auto-scaling      |
| Security Groups  | Network access control                  |

### Services Deployed

| Service              | CPU  | Memory | Replicas |
| -------------------- | ---- | ------ | -------- |
| api-gateway          | 512  | 1024   | 2-10     |
| transaction-service  | 1024 | 2048   | 2-20     |
| fraud-service        | 512  | 1024   | 2-5      |
| notification-service | 256  | 512    | 1-3      |

### Auto Scaling

```typescript
const scalingConfig = {
  minCapacity: 2,
  maxCapacity: 20,
  targetCpuUtilization: 70,
  targetMemoryUtilization: 80,
  scaleInCooldown: 300,
  scaleOutCooldown: 60,
};
```

### App Mesh Configuration

Each service runs with an Envoy sidecar:

- **Proxy CPU**: 256 units
- **Proxy Memory**: 512 MB
- **Tracing**: X-Ray enabled
- **Access Logging**: CloudWatch Logs

### Outputs

| Output         | Type   | Description      |
| -------------- | ------ | ---------------- |
| ecsClusterArn  | string | ECS cluster ARN  |
| ecsClusterName | string | ECS cluster name |
| appMeshName    | string | App Mesh name    |

---

## API Stack

**File**: `src/constructs/api-stack.ts`

### Purpose

Creates API Gateway, Application Load Balancer, Global Accelerator, and Lambda functions.

### Resources Created

| Resource             | Description                 |
| -------------------- | --------------------------- |
| API Gateway          | REST API with usage plans   |
| ALB                  | Application Load Balancer   |
| Target Groups        | ECS service targets         |
| Global Accelerator   | Global traffic distribution |
| Lambda (Transaction) | Transaction processing      |
| Lambda (Fraud)       | Fraud detection             |

### API Gateway Configuration

| Setting    | Value        |
| ---------- | ------------ |
| Type       | REST         |
| Endpoint   | REGIONAL     |
| Throttling | 10,000 req/s |
| Burst      | 5,000        |
| Caching    | 300 seconds  |

### Lambda Functions

| Function              | Runtime    | Memory  | Timeout |
| --------------------- | ---------- | ------- | ------- |
| transaction-processor | nodejs18.x | 1024 MB | 30s     |
| fraud-detector        | nodejs18.x | 2048 MB | 60s     |

### Outputs

| Output               | Type   | Description     |
| -------------------- | ------ | --------------- |
| apiGatewayUrl        | string | API Gateway URL |
| loadBalancerDns      | string | ALB DNS name    |
| globalAcceleratorDns | string | GA DNS name     |

---

## Messaging Stack

**File**: `src/constructs/messaging-stack.ts`

### Purpose

Deploys SQS queues, Kinesis streams, and EventBridge for event-driven architecture.

### Resources Created

| Resource          | Description               |
| ----------------- | ------------------------- |
| SQS FIFO Queue    | Transaction processing    |
| SQS DLQ           | Failed message handling   |
| Kinesis Stream    | Real-time event streaming |
| EventBridge Bus   | Cross-service events      |
| EventBridge Rules | Event routing             |

### SQS Configuration

| Setting            | Value         | Rationale               |
| ------------------ | ------------- | ----------------------- |
| Type               | FIFO          | Exactly-once, ordered   |
| Deduplication      | Content-based | No duplicate processing |
| Visibility Timeout | 30s           | Match Lambda timeout    |
| Message Retention  | 14 days       | Compliance              |
| DLQ Max Receives   | 3             | Retry limit             |

### Kinesis Configuration

| Setting          | Value    | Rationale              |
| ---------------- | -------- | ---------------------- |
| Shards           | 4        | ~4 MB/s write capacity |
| Retention        | 24 hours | Replay capability      |
| Encryption       | KMS      | Compliance             |
| Enhanced Fan-Out | No       | Cost optimization      |

### Outputs

| Output              | Type   | Description          |
| ------------------- | ------ | -------------------- |
| transactionQueueUrl | string | SQS queue URL        |
| transactionQueueArn | string | SQS queue ARN        |
| kinesisStreamName   | string | Kinesis stream name  |
| eventBusName        | string | EventBridge bus name |

---

## Storage Stack

**File**: `src/constructs/storage-stack.ts`

### Purpose

Creates S3 buckets for transaction archives, audit logs, and backups.

### Resources Created

| Resource                 | Description          |
| ------------------------ | -------------------- |
| S3 Bucket (Transactions) | Transaction archives |
| S3 Bucket (Audit)        | Audit logs           |
| S3 Bucket (Backup)       | Database backups     |
| Lifecycle Rules          | Data retention       |
| Replication Rules        | Cross-region backup  |

### Bucket Configuration

| Bucket       | Versioning | Encryption | Lifecycle                 |
| ------------ | ---------- | ---------- | ------------------------- |
| Transactions | Yes        | KMS        | 90d → IA, 365d → Glacier  |
| Audit        | Yes        | KMS        | 7y retention (compliance) |
| Backup       | Yes        | KMS        | 30d retention             |

### Object Lock (Audit Bucket)

```typescript
const objectLockConfig = {
  mode: 'GOVERNANCE',
  days: 2555, // 7 years
};
```

### Outputs

| Output                | Type   | Description        |
| --------------------- | ------ | ------------------ |
| transactionBucketName | string | Transaction bucket |
| auditBucketName       | string | Audit bucket       |
| backupBucketName      | string | Backup bucket      |

---

## Monitoring Stack

**File**: `src/constructs/monitoring-stack.ts`

### Purpose

Sets up CloudWatch dashboards, alarms, and SNS topics for observability.

### Resources Created

| Resource             | Description         |
| -------------------- | ------------------- |
| CloudWatch Dashboard | Operational metrics |
| CloudWatch Alarms    | Threshold alerts    |
| SNS Topics           | Alert notifications |
| Log Groups           | Centralized logging |

### Alarms

| Alarm             | Metric                      | Threshold | Period |
| ----------------- | --------------------------- | --------- | ------ |
| HighErrorRate     | 5xx errors                  | > 1%      | 5 min  |
| HighLatency       | P99 latency                 | > 500ms   | 5 min  |
| DLQMessages       | ApproximateNumberOfMessages | > 0       | 1 min  |
| AuroraCPU         | CPUUtilization              | > 80%     | 10 min |
| AuroraConnections | DatabaseConnections         | > 80%     | 5 min  |

### Dashboard Widgets

- Request rate and error rate
- Latency percentiles (P50, P90, P99)
- ECS task count and CPU/memory
- Database connections and IOPS
- Queue depth and processing time

### Outputs

| Output        | Type   | Description          |
| ------------- | ------ | -------------------- |
| dashboardUrl  | string | Dashboard URL        |
| alertTopicArn | string | SNS topic for alerts |

---

## Compliance Stack

**File**: `src/constructs/compliance-stack.ts`

### Purpose

Implements compliance controls for PCI-DSS including CloudTrail, Config, and GuardDuty.

### Resources Created

| Resource         | Description       |
| ---------------- | ----------------- |
| CloudTrail       | API audit logging |
| AWS Config Rules | Compliance checks |
| GuardDuty        | Threat detection  |
| Security Hub     | Security posture  |

### Config Rules

| Rule                        | Description           |
| --------------------------- | --------------------- |
| encrypted-volumes           | EBS volumes encrypted |
| rds-storage-encrypted       | RDS encrypted         |
| s3-bucket-ssl-requests-only | HTTPS only            |
| vpc-flow-logs-enabled       | VPC logging           |

### Outputs

| Output              | Type   | Description        |
| ------------------- | ------ | ------------------ |
| cloudTrailArn       | string | CloudTrail ARN     |
| guardDutyDetectorId | string | GuardDuty detector |
