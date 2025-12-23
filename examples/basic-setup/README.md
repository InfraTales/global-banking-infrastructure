# Basic Setup Example

A minimal single-region deployment for development and testing.

## What's Included

- Single VPC with 3 AZs
- Aurora Serverless v2 (min 0.5 ACU)
- Single ECS service
- Basic monitoring

## What's NOT Included

- Multi-region replication
- Global Accelerator
- Transit Gateway
- Full compliance stack

## Deployment

```bash
cd examples/basic-setup
pulumi stack init basic
pulumi up
```

## Estimated Cost

~$300-500/month
