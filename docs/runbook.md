# Operational Runbook

> Procedures for common operational tasks and incident response.

## Table of Contents

- [Daily Operations](#daily-operations)
- [Incident Response](#incident-response)
- [Failover Procedures](#failover-procedures)
- [Backup and Restore](#backup-and-restore)
- [Scaling Operations](#scaling-operations)

---

## Daily Operations

### Health Check

```bash
# Check ECS services
aws ecs list-services --cluster global-banking-prod

# Check Aurora status
aws rds describe-db-clusters \
  --db-cluster-identifier global-banking-prod \
  --query 'DBClusters[0].Status'

# Check recent alarms
aws cloudwatch describe-alarms \
  --state-value ALARM \
  --alarm-name-prefix global-banking
```

### Log Review

```bash
# Recent errors (last hour)
aws logs filter-log-events \
  --log-group-name /ecs/global-banking-prod \
  --filter-pattern "ERROR" \
  --start-time $(date -d '1 hour ago' +%s000)
```

---

## Incident Response

### High Error Rate

1. **Identify**: Check CloudWatch dashboard for error spike
2. **Isolate**: Determine affected service from X-Ray traces
3. **Mitigate**: Scale up affected service or rollback
4. **Resolve**: Fix root cause and deploy

### Database Connection Issues

1. Check Aurora cluster status
2. Verify security group rules
3. Check connection pool metrics
4. Restart affected ECS tasks if needed

### DLQ Messages

1. Check DLQ message count
2. Sample failed messages for error patterns
3. Fix processing logic
4. Replay messages from DLQ

---

## Failover Procedures

### Aurora Regional Failover

```bash
# Promote secondary to primary
aws rds failover-global-cluster \
  --global-cluster-identifier global-banking-global \
  --target-db-cluster-identifier global-banking-eu-west-1
```

**RTO**: ~1 minute
**RPO**: ~1 second (replication lag)

### Manual Traffic Failover

1. Update Route 53 health check to fail primary
2. Or update Global Accelerator endpoint weights

---

## Backup and Restore

### Aurora Point-in-Time Restore

```bash
aws rds restore-db-cluster-to-point-in-time \
  --source-db-cluster-identifier global-banking-prod \
  --db-cluster-identifier global-banking-restore \
  --restore-to-time 2024-01-15T10:00:00Z
```

### DynamoDB Restore

```bash
aws dynamodb restore-table-to-point-in-time \
  --source-table-name global-banking-sessions \
  --target-table-name global-banking-sessions-restore \
  --restore-date-time 2024-01-15T10:00:00Z
```

---

## Scaling Operations

### Manual ECS Scaling

```bash
aws ecs update-service \
  --cluster global-banking-prod \
  --service api-gateway \
  --desired-count 10
```

### Aurora Scaling

```bash
aws rds modify-db-cluster \
  --db-cluster-identifier global-banking-prod \
  --serverless-v2-scaling-configuration MinCapacity=2,MaxCapacity=32
```

---

## Contacts

| Role             | Contact              |
| ---------------- | -------------------- |
| On-Call Engineer | PagerDuty            |
| Database Admin   | #db-team Slack       |
| Security         | security@company.com |
