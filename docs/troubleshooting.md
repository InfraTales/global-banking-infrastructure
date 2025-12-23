# Troubleshooting Guide

> Solutions for common issues with the Global Banking Infrastructure.

## Table of Contents

- [Deployment Issues](#deployment-issues)
- [Runtime Issues](#runtime-issues)
- [Database Issues](#database-issues)
- [Networking Issues](#networking-issues)

---

## Deployment Issues

### "Resource limit exceeded"

**Error**:

```
Error: You have exceeded the limit for VPCs in this region
```

**Solution**:

1. Check current limits: `aws service-quotas list-service-quotas --service-code vpc`
2. Request increase or delete unused VPCs

### "Access denied"

**Error**:

```
Error: User is not authorized to perform: ecs:CreateCluster
```

**Solution**:

1. Verify IAM permissions
2. Check for SCPs blocking actions
3. Ensure correct AWS profile is active

### "Timeout waiting for resource"

**Error**:

```
Error: Timeout waiting for Aurora cluster
```

**Solution**:

- Aurora can take 10-15 minutes
- Check AWS console for actual status
- Retry deployment

### "KMS key not found"

**Error**:

```
Error: Key 'alias/global-banking-key' does not exist
```

**Solution**:

- Ensure Security Stack deployed first
- Check key exists in correct region

---

## Runtime Issues

### ECS Tasks Failing to Start

**Symptoms**: Tasks stuck in PENDING or failing immediately

**Checks**:

```bash
# Check task stopped reason
aws ecs describe-tasks \
  --cluster global-banking-prod \
  --tasks <task-arn> \
  --query 'tasks[0].stoppedReason'
```

**Common causes**:

- Image pull failures → Check ECR permissions
- Memory limits → Increase task memory
- Secrets access → Check Secrets Manager permissions

### High Latency

**Symptoms**: P99 latency > 500ms

**Checks**:

1. X-Ray traces for slow spans
2. Aurora Performance Insights
3. ElastiCache hit ratio

**Solutions**:

- Scale up ECS tasks
- Increase Aurora ACUs
- Optimize slow queries

### DLQ Messages Accumulating

**Symptoms**: Messages in dead-letter queue

**Checks**:

```bash
# Sample DLQ messages
aws sqs receive-message \
  --queue-url <dlq-url> \
  --max-number-of-messages 5
```

**Solutions**:

- Fix processing logic
- Increase Lambda timeout
- Check downstream service health

---

## Database Issues

### Aurora Connection Exhausted

**Symptoms**: "Too many connections" errors

**Solution**:

```bash
# Check current connections
aws cloudwatch get-metric-statistics \
  --namespace AWS/RDS \
  --metric-name DatabaseConnections \
  --dimensions Name=DBClusterIdentifier,Value=global-banking-prod \
  --start-time $(date -u -d '1 hour ago' +%FT%TZ) \
  --end-time $(date -u +%FT%TZ) \
  --period 300 \
  --statistics Maximum
```

- Increase max_connections parameter
- Use RDS Proxy for connection pooling
- Fix connection leaks in application

### Replication Lag

**Symptoms**: Data inconsistency between regions

**Checks**:

```bash
aws cloudwatch get-metric-statistics \
  --namespace AWS/RDS \
  --metric-name AuroraGlobalDBReplicationLag \
  --dimensions Name=DBClusterIdentifier,Value=global-banking-eu-west-1 \
  --start-time $(date -u -d '1 hour ago' +%FT%TZ) \
  --end-time $(date -u +%FT%TZ) \
  --period 60 \
  --statistics Average
```

**Solutions**:

- Check network connectivity
- Reduce write volume
- Scale up writer instance

---

## Networking Issues

### VPC Endpoint Failures

**Symptoms**: Timeouts connecting to AWS services

**Checks**:

```bash
# Check endpoint status
aws ec2 describe-vpc-endpoints \
  --filters "Name=vpc-id,Values=<vpc-id>" \
  --query 'VpcEndpoints[*].[ServiceName,State]'
```

**Solutions**:

- Verify security group allows traffic
- Check route tables
- Ensure DNS resolution enabled

### NAT Gateway Issues

**Symptoms**: Private subnet can't reach internet

**Checks**:

- NAT Gateway state in console
- Route table has 0.0.0.0/0 → NAT Gateway
- NAT Gateway has Elastic IP

### Transit Gateway Connectivity

**Symptoms**: Cross-region communication failing

**Checks**:

```bash
# Check TGW attachments
aws ec2 describe-transit-gateway-attachments \
  --filters "Name=transit-gateway-id,Values=<tgw-id>"
```

**Solutions**:

- Verify route tables in both regions
- Check security groups allow cross-region traffic
- Ensure TGW route propagation enabled

---

## Getting More Help

1. Check CloudWatch Logs for detailed errors
2. Use X-Ray for distributed tracing
3. Open an issue on GitHub
4. Contact AWS Support for service issues
