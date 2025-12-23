# Security Policy

## Reporting a Vulnerability

If you discover a security vulnerability in this project, please report it responsibly:

1. **Do NOT** open a public issue
2. Email security concerns to: security@infratales.dev
3. Include detailed steps to reproduce
4. Allow 48 hours for initial response

## Security Model

This infrastructure implements defense-in-depth security:

### Network Security

| Layer   | Control      | Implementation                 |
| ------- | ------------ | ------------------------------ |
| Edge    | WAF          | AWS WAF with managed rule sets |
| Edge    | DDoS         | AWS Shield Standard            |
| Network | Isolation    | Private subnets, no public IPs |
| Network | Segmentation | Security groups, NACLs         |
| Network | Endpoints    | VPC Endpoints for AWS services |

### Data Security

| Data State | Control        | Implementation                 |
| ---------- | -------------- | ------------------------------ |
| At Rest    | Encryption     | KMS with customer-managed keys |
| In Transit | Encryption     | TLS 1.2+ everywhere            |
| In Use     | Access Control | IAM roles, least privilege     |

### Identity & Access

| Component | Control        | Implementation                       |
| --------- | -------------- | ------------------------------------ |
| Users     | Authentication | Cognito with MFA                     |
| Services  | Authorization  | IAM roles, no long-lived credentials |
| Secrets   | Management     | Secrets Manager with rotation        |

### Audit & Compliance

| Requirement | Control     | Implementation            |
| ----------- | ----------- | ------------------------- |
| Logging     | Audit Trail | CloudTrail, VPC Flow Logs |
| Monitoring  | Detection   | GuardDuty, Security Hub   |
| Compliance  | PCI-DSS     | See mapping below         |

## PCI-DSS Compliance Mapping

This infrastructure supports PCI-DSS compliance for the following requirements:

| Requirement | Description            | Implementation                              |
| ----------- | ---------------------- | ------------------------------------------- |
| 1           | Firewall configuration | Security groups, NACLs, WAF                 |
| 2           | No vendor defaults     | Custom configurations, no default passwords |
| 3           | Protect stored data    | KMS encryption at rest                      |
| 4           | Encrypt transmission   | TLS 1.2+ for all traffic                    |
| 5           | Anti-malware           | GuardDuty for threat detection              |
| 6           | Secure systems         | Managed services, patching handled by AWS   |
| 7           | Restrict access        | IAM roles, least privilege                  |
| 8           | Identify users         | Cognito with MFA                            |
| 9           | Physical security      | AWS data centers (SOC 2 certified)          |
| 10          | Track access           | CloudTrail, CloudWatch Logs                 |
| 11          | Test security          | Security Hub, Config Rules                  |
| 12          | Security policy        | This document + operational procedures      |

## Known Security Considerations

### What This Infrastructure Does NOT Cover

1. **Application-level security** - Input validation, SQL injection prevention
2. **Key ceremony** - Initial KMS key creation and custody
3. **Incident response** - Playbooks and procedures
4. **Penetration testing** - Regular security assessments

### Shared Responsibility

| AWS Responsibility       | Your Responsibility      |
| ------------------------ | ------------------------ |
| Physical security        | IAM policies             |
| Network infrastructure   | Security group rules     |
| Hypervisor security      | Application code         |
| Managed service patching | Configuration management |

## Security Checklist

Before deploying to production:

- [ ] Review IAM policies for least privilege
- [ ] Enable MFA for all human users
- [ ] Configure CloudTrail in all regions
- [ ] Enable GuardDuty
- [ ] Review security group rules
- [ ] Verify encryption is enabled everywhere
- [ ] Test disaster recovery procedures
- [ ] Document incident response procedures

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.x     | ✅        |
| < 1.0   | ❌        |

## Security Updates

Security updates are released as patch versions. Subscribe to releases to be notified.
