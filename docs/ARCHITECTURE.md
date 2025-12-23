# Architecture Guide

> Deep dive into the Global Banking Infrastructure architecture, design decisions, and trade-offs.

## Table of Contents

- [Design Principles](#design-principles)
- [Network Architecture](#network-architecture)
- [Compute Architecture](#compute-architecture)
- [Database Architecture](#database-architecture)
- [Messaging Architecture](#messaging-architecture)
- [Security Architecture](#security-architecture)
- [Monitoring Architecture](#monitoring-architecture)
- [Failure Scenarios](#failure-scenarios)
- [Cost Breakdown](#cost-breakdown)

---

## Design Principles

### 1. Defense in Depth

Multiple security layers: WAF → ALB → Security Groups → NACLs → Encryption

### 2. Blast Radius Minimization

Failures are isolated to single components, not entire regions.

### 3. Cost-Aware Design

Every component choice considers cost implications. We document them.

### 4. Operational Simplicity

Prefer managed services over self-managed. Less to operate = fewer incidents.

---

## Network Architecture

### VPC Design

```
┌─────────────────────────────────────────────────────────────────┐
│                         VPC (10.29.0.0/16)                      │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    PUBLIC SUBNETS                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │   │
│  │  │ 10.29.0.0/24│  │10.29.1.0/24 │  │10.29.2.0/24 │      │   │
│  │  │   (AZ-a)    │  │   (AZ-b)    │  │   (AZ-c)    │      │   │
│  │  │   NAT GW    │  │             │  │             │      │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   PRIVATE SUBNETS                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │   │
│  │  │10.29.10.0/24│  │10.29.11.0/24│  │10.29.12.0/24│      │   │
│  │  │   (AZ-a)    │  │   (AZ-b)    │  │   (AZ-c)    │      │   │
│  │  │  ECS Tasks  │  │  ECS Tasks  │  │  ECS Tasks  │      │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   DATABASE SUBNETS                       │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │   │
│  │  │10.29.20.0/24│  │10.29.21.0/24│  │10.29.22.0/24│      │   │
│  │  │   (AZ-a)    │  │   (AZ-b)    │  │   (AZ-c)    │      │   │
│  │  │   Aurora    │  │   Aurora    │  │   Aurora    │      │   │
│  │  └─────────────┘  └─────────────┘  └─────────────┘      │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### Why This Design

| Decision                    | Rationale                  | Trade-off                    |
| --------------------------- | -------------------------- | ---------------------------- |
| 3 AZs                       | High availability          | Higher cost (3x NAT Gateway) |
| Private subnets for compute | Security - no public IPs   | Requires NAT Gateway         |
| Separate DB subnets         | Isolation, different NACLs | More subnets to manage       |
| Single NAT Gateway          | Cost optimization          | Single point of failure      |

### Transit Gateway

For multi-region connectivity:

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│  US-EAST-1  │◄───────►│   Transit   │◄───────►│  EU-WEST-1  │
│     VPC     │         │   Gateway   │         │     VPC     │
└─────────────┘         └─────────────┘         └─────────────┘
                              │
                              ▼
                        ┌─────────────┐
                        │AP-SOUTHEAST │
                        │     VPC     │
                        └─────────────┘
```

**Cost**: ~$0.05/GB data transfer + $0.05/hour per attachment

### VPC Endpoints

We use 9 VPC Endpoints to avoid NAT Gateway costs for AWS service traffic:

| Endpoint        | Type      | Why                   |
| --------------- | --------- | --------------------- |
| S3              | Gateway   | Free, high volume     |
| DynamoDB        | Gateway   | Free, high volume     |
| ECR (api, dkr)  | Interface | Container pulls       |
| ECS             | Interface | Task management       |
| Logs            | Interface | CloudWatch Logs       |
| Secrets Manager | Interface | Secret retrieval      |
| KMS             | Interface | Encryption operations |
| STS             | Interface | IAM role assumption   |

---

## Compute Architecture

### ECS Fargate

```
┌─────────────────────────────────────────────────────────────┐
│                      ECS CLUSTER                            │
│                                                             │
│  ┌─────────────────┐  ┌─────────────────┐                  │
│  │  Service: API   │  │ Service: Worker │                  │
│  │  ┌───────────┐  │  │  ┌───────────┐  │                  │
│  │  │  Task 1   │  │  │  │  Task 1   │  │                  │
│  │  │ ┌───────┐ │  │  │  │ ┌───────┐ │  │                  │
│  │  │ │ App   │ │  │  │  │ │ App   │ │  │                  │
│  │  │ ├───────┤ │  │  │  │ ├───────┤ │  │                  │
│  │  │ │ Envoy │ │  │  │  │ │ Envoy │ │  │                  │
│  │  │ └───────┘ │  │  │  │ └───────┘ │  │                  │
│  │  └───────────┘  │  │  └───────────┘  │                  │
│  │  ┌───────────┐  │  │  ┌───────────┐  │                  │
│  │  │  Task 2   │  │  │  │  Task 2   │  │                  │
│  │  └───────────┘  │  │  └───────────┘  │                  │
│  └─────────────────┘  └─────────────────┘                  │
└─────────────────────────────────────────────────────────────┘
```

### App Mesh (Service Mesh)

Every task runs an Envoy sidecar for:

- **mTLS**: Encrypted service-to-service communication
- **Observability**: Distributed tracing with X-Ray
- **Traffic management**: Retries, timeouts, circuit breakers

**Trade-off**: +256MB memory per task, +$5-10/month per service

### Auto Scaling

| Metric        | Scale Out  | Scale In  | Cooldown |
| ------------- | ---------- | --------- | -------- |
| CPU           | > 70%      | < 30%     | 300s     |
| Memory        | > 80%      | < 40%     | 300s     |
| Request Count | > 1000/min | < 200/min | 60s      |

---

## Database Architecture

### Aurora Global Database

```
┌─────────────────────────────────────────────────────────────┐
│                    AURORA GLOBAL DATABASE                   │
│                                                             │
│  ┌─────────────────────┐      ┌─────────────────────┐      │
│  │    US-EAST-1        │      │    EU-WEST-1        │      │
│  │    (PRIMARY)        │      │    (REPLICA)        │      │
│  │                     │      │                     │      │
│  │  ┌───────────────┐  │      │  ┌───────────────┐  │      │
│  │  │    Writer     │──┼──────┼─►│    Reader     │  │      │
│  │  │   Instance    │  │ <1s  │  │   Instance    │  │      │
│  │  └───────────────┘  │ lag  │  └───────────────┘  │      │
│  │  ┌───────────────┐  │      │  ┌───────────────┐  │      │
│  │  │    Reader     │  │      │  │    Reader     │  │      │
│  │  │   Instance    │  │      │  │   Instance    │  │      │
│  │  └───────────────┘  │      │  └───────────────┘  │      │
│  └─────────────────────┘      └─────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
```

### Configuration

| Setting             | Value         | Rationale                                  |
| ------------------- | ------------- | ------------------------------------------ |
| Engine              | PostgreSQL 15 | Best balance of features and compatibility |
| Instance            | Serverless v2 | Cost optimization for variable workloads   |
| Min ACU             | 0.5           | Allow scale to zero in dev                 |
| Max ACU             | 16            | Handle peak loads                          |
| Backup Retention    | 7 days        | Compliance requirement                     |
| Deletion Protection | Yes           | Prevent accidents                          |

### DynamoDB Global Tables

For session management and high-throughput key-value access:

| Table    | Partition Key | Sort Key  | GSI             |
| -------- | ------------- | --------- | --------------- |
| Sessions | userId        | sessionId | expiresAt-index |

**Replication**: Automatic to all configured regions, ~1 second lag

### ElastiCache Redis

| Setting    | Value                      | Rationale                          |
| ---------- | -------------------------- | ---------------------------------- |
| Node Type  | cache.r6g.large            | Good balance of memory and network |
| Nodes      | 2 (primary + replica)      | High availability                  |
| Multi-AZ   | Yes                        | Automatic failover                 |
| Encryption | Yes (in-transit + at-rest) | Compliance                         |

---

## Messaging Architecture

### Transaction Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│   API    │────►│ SQS FIFO │────►│  Lambda  │────►│  Aurora  │
│ Gateway  │     │  Queue   │     │Processor │     │    DB    │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │                                  │
                      ▼                                  ▼
                ┌──────────┐                      ┌──────────┐
                │   DLQ    │                      │ Kinesis  │
                │  (FIFO)  │                      │  Stream  │
                └──────────┘                      └──────────┘
                                                       │
                                                       ▼
                                                 ┌──────────┐
                                                 │EventBridge│
                                                 └──────────┘
```

### SQS FIFO Configuration

| Setting            | Value         | Rationale               |
| ------------------ | ------------- | ----------------------- |
| Deduplication      | Content-based | Exactly-once processing |
| Message Group      | transactionId | Order per transaction   |
| Visibility Timeout | 30s           | Match Lambda timeout    |
| DLQ Max Receives   | 3             | Retry failed messages   |

### Kinesis Data Streams

| Setting    | Value    | Rationale                |
| ---------- | -------- | ------------------------ |
| Shards     | 4        | ~4MB/s write, 8MB/s read |
| Retention  | 24 hours | Replay capability        |
| Encryption | KMS      | Compliance               |

---

## Security Architecture

See [SECURITY.md](../SECURITY.md) for full details.

### Defense in Depth

```
┌─────────────────────────────────────────────────────────────┐
│                         INTERNET                            │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      AWS SHIELD                             │
│                     (DDoS Protection)                       │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         WAF                                 │
│            (Rate Limiting, SQL Injection, XSS)              │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                         ALB                                 │
│                    (TLS Termination)                        │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                   SECURITY GROUPS                           │
│                  (Port-level filtering)                     │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    APP MESH (mTLS)                          │
│              (Service-to-service encryption)                │
└─────────────────────────────┬───────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    APPLICATION                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Monitoring Architecture

### CloudWatch Dashboards

| Dashboard | Metrics                                   |
| --------- | ----------------------------------------- |
| Overview  | Request rate, error rate, latency P50/P99 |
| Database  | Connections, IOPS, replication lag        |
| Compute   | CPU, memory, task count                   |
| Messaging | Queue depth, processing time, DLQ count   |

### Alarms

| Alarm           | Threshold             | Action          |
| --------------- | --------------------- | --------------- |
| High Error Rate | > 1% for 5 min        | SNS → PagerDuty |
| High Latency    | P99 > 500ms for 5 min | SNS → Slack     |
| DLQ Messages    | > 0                   | SNS → PagerDuty |
| Aurora CPU      | > 80% for 10 min      | SNS → Slack     |

---

## Failure Scenarios

### Scenario 1: Single AZ Failure

**Impact**: 33% capacity loss
**Recovery**: Automatic (ECS redistributes tasks, Aurora fails over)
**RTO**: < 5 minutes

### Scenario 2: Regional Outage

**Impact**: Primary region unavailable
**Recovery**: Manual failover to secondary region
**RTO**: < 1 hour
**RPO**: < 5 minutes (Aurora replication lag)

### Scenario 3: Database Corruption

**Impact**: Data integrity issues
**Recovery**: Point-in-time restore from backups
**RTO**: 1-4 hours
**RPO**: Up to 5 minutes of data loss

---

## Cost Breakdown

### Production (Multi-Region)

| Component        | Monthly Cost | % of Total |
| ---------------- | ------------ | ---------- |
| Aurora Global    | $1,200       | 30%        |
| NAT Gateways (6) | $600         | 15%        |
| ECS Fargate      | $500         | 12%        |
| ElastiCache      | $400         | 10%        |
| Data Transfer    | $350         | 9%         |
| Transit Gateway  | $300         | 8%         |
| VPC Endpoints    | $200         | 5%         |
| Other            | $450         | 11%        |
| **Total**        | **~$4,000**  | 100%       |

See [COST_ANALYSIS.md](COST_ANALYSIS.md) for optimization strategies.
