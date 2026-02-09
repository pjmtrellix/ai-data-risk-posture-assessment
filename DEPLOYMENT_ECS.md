# CTI Assessment Application - ECS Deployment Guide

## Overview

This guide covers deploying the CTI Assessment application as a containerized service to AWS ECS Fargate using your existing `dlp-scanner-2-production-cluster` infrastructure.

## Architecture

- **Frontend**: React application (served from container)
- **Backend**: Node.js Express API (in same container)
- **Container Platform**: AWS ECS Fargate (serverless containers)
- **Load Balancer**: Existing Application Load Balancer
- **Network**: Existing VPC with private subnets
- **Database**: AWS DynamoDB
- **Container Registry**: Amazon ECR

## Security Features Implemented

All **Phase 1 Critical Security Fixes** have been applied:

### ✅ Fixed Issues

1. **CORS Configuration** - No wildcard allowed, must specify exact origin
2. **Input Validation** - Comprehensive validation on all API endpoints
3. **Sensitive Data Logging** - PII removed from logs
4. **Request Size Limits** - 1MB payload limit to prevent DoS
5. **Rate Limiting** - 100 requests per 15 minutes per IP
6. **Security Headers** - Helmet.js with CSP, HSTS, X-Frame-Options
7. **Authorization** - List endpoint requires email parameter
8. **VPC Isolation** - Tasks run in private subnets
9. **No Public IPs** - Tasks have no direct internet access
10. **Container Security** - Non-root user, minimal Alpine image

## Prerequisites

### 1. AWS Resources (from existing cluster)
- ✅ VPC ID
- ✅ Private Subnet IDs (2 in different AZs)
- ✅ Security Group ID
- ✅ Load Balancer ARN
- ✅ Load Balancer Listener ARN (HTTPS)
- ✅ ECS Cluster Name: `dlp-scanner-2-production-cluster`

### 2. Required AWS Tools
```bash
# AWS CLI v2
aws --version  # Should be 2.x

# Docker
docker --version

# jq (for JSON processing)
jq --version
```

### 3. DynamoDB Table
Ensure the DynamoDB table exists:
```bash
aws dynamodb describe-table \
  --table-name cti-assessments-prod \
  --region us-west-2
```

If it doesn't exist, create it using:
```bash
aws cloudformation create-stack \
  --stack-name cti-assessment-dynamodb \
  --template-body file://infrastructure/cloudformation/dynamodb-table.yaml \
  --region us-west-2
```

## Deployment Steps

### Step 1: Retrieve Existing Infrastructure Configuration

Run the resource discovery script:

```bash
./scripts/get-existing-resources.sh
```

This script will:
- Query your existing ECS cluster
- Extract VPC, subnet, and security group information
- Get load balancer and listener ARNs
- Generate a parameter file: `infrastructure/parameters/ecs-prod-params.json`

### Step 2: Review Parameter File

Edit `infrastructure/parameters/ecs-prod-params.json` if needed:

```json
{
  "ParameterKey": "AllowedOrigin",
  "ParameterValue": "https://your-alb-dns.us-west-2.elb.amazonaws.com"
}
```

**IMPORTANT**: The `AllowedOrigin` must match your actual ALB DNS name or custom domain.

### Step 3: Build and Deploy

Run the deployment script:

```bash
./scripts/deploy-ecs.sh prod
```

This script will:
1. Create ECR repository (if it doesn't exist)
2. Build Docker image
3. Push image to ECR
4. Deploy CloudFormation stack
5. Create/update ECS service

**For production, you'll be prompted to confirm the deployment.**

### Step 4: Verify Deployment

Check service status:

```bash
aws ecs describe-services \
  --cluster dlp-scanner-2-production-cluster \
  --services cti-assessment-prod \
  --region us-west-2
```

View logs:

```bash
aws logs tail /ecs/cti-assessment-prod --follow --region us-west-2
```

Health check:

```bash
# Replace with your ALB DNS
curl https://your-alb-dns.us-west-2.elb.amazonaws.com/health
```

## Environment Variables

The container uses these environment variables (configured in CloudFormation):

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment name | `prod` |
| `PORT` | Container port | `3000` |
| `AWS_REGION` | AWS region | `us-west-2` |
| `TABLE_NAME` | DynamoDB table | `cti-assessments-prod` |
| `ALLOWED_ORIGIN` | CORS allowed origin | `https://your-alb.elb.amazonaws.com` |
| `VERSION` | Application version | `1.0.0` |

## API Endpoints

The application exposes these endpoints:

### Health Check
```
GET /health
```

Returns service health status and DynamoDB connectivity.

### Submit Assessment
```
POST /api/assessments
Content-Type: application/json

{
  "assessmentId": "assessment_1234567890_abc123",
  "userInfo": { ... },
  "responses": [ ... ],
  "domainScores": [ ... ],
  "overallScore": 35,
  "overallPercentage": 79.5
}
```

### Get Assessment
```
GET /api/assessments/:assessmentId
```

### List Assessments
```
GET /api/assessments?email=user@example.com&limit=20
```

**Note**: Email parameter is required for security.

## Auto Scaling

The service automatically scales based on:

- **CPU Utilization**: Scales when CPU > 70%
- **Memory Utilization**: Scales when Memory > 80%
- **Min Capacity**: 2 tasks (prod), 1 task (dev)
- **Max Capacity**: 10 tasks (prod), 4 tasks (dev)

## Monitoring

### CloudWatch Dashboards

View metrics in CloudWatch:
- ECS Service Metrics
- Container CPU/Memory
- ALB Target Health
- Request counts and error rates

### CloudWatch Alarms

Alarms are configured for:
- High CPU utilization (> 85%)
- High Memory utilization (> 90%)
- Unhealthy tasks

### Logs

Application logs are in CloudWatch Logs:
```
/ecs/cti-assessment-prod
```

View logs:
```bash
aws logs tail /ecs/cti-assessment-prod --follow --region us-west-2
```

## Rollback

If deployment fails or issues are detected:

```bash
# Rollback to previous task definition
aws ecs update-service \
  --cluster dlp-scanner-2-production-cluster \
  --service cti-assessment-prod \
  --task-definition cti-assessment-prod:PREVIOUS_REVISION \
  --force-new-deployment \
  --region us-west-2
```

Or delete the CloudFormation stack:

```bash
aws cloudformation delete-stack \
  --stack-name cti-assessment-ecs-prod \
  --region us-west-2
```

## Troubleshooting

### Container Won't Start

Check CloudWatch logs:
```bash
aws logs tail /ecs/cti-assessment-prod --since 10m --region us-west-2
```

Common issues:
- Missing environment variables
- DynamoDB table doesn't exist
- Insufficient IAM permissions

### Tasks Are Unhealthy

1. Check health endpoint:
```bash
# Get task IP (only accessible from within VPC)
aws ecs describe-tasks \
  --cluster dlp-scanner-2-production-cluster \
  --tasks TASK_ARN \
  --region us-west-2
```

2. Check target group health:
```bash
aws elbv2 describe-target-health \
  --target-group-arn TARGET_GROUP_ARN \
  --region us-west-2
```

### CORS Errors

Ensure `AllowedOrigin` parameter matches exactly:
```bash
# Check current setting
aws ecs describe-task-definition \
  --task-definition cti-assessment-prod \
  --region us-west-2 \
  --query 'taskDefinition.containerDefinitions[0].environment[?name==`ALLOWED_ORIGIN`]'
```

Update if incorrect by redeploying with correct parameter.

## Cost Optimization

Current configuration:
- **2 Fargate tasks** (512 CPU, 1024 MB Memory)
- **Estimated cost**: ~$25-30/month for always-running tasks

To reduce costs:
1. Use fewer tasks in dev/staging
2. Consider AWS App Runner (simpler, potentially cheaper)
3. Use Lambda if traffic is very sporadic

## Security Best Practices

### ✅ Implemented
- Tasks run in private subnets
- No public IP addresses
- Security groups restrict traffic
- Container runs as non-root user
- Secrets managed via AWS Secrets Manager (if needed)
- CORS restricted to specific origin
- Rate limiting enabled
- Input validation on all endpoints
- PII removed from logs

### 🔄 Recommended Next Steps
- Enable AWS WAF on ALB
- Implement API authentication (Cognito/API Gateway)
- Enable container image scanning
- Set up automated security patching
- Implement AWS Config rules

## Updating the Application

### Code Changes

1. Make code changes
2. Commit to git
3. Run deployment:
```bash
./scripts/deploy-ecs.sh prod
```

The script will:
- Build new image with timestamp tag
- Push to ECR
- Update ECS service with new task definition
- Perform rolling deployment (zero downtime)

### Configuration Changes

Update `infrastructure/parameters/ecs-prod-params.json` and redeploy:

```bash
./scripts/deploy-ecs.sh prod
```

## Support and Maintenance

### Regular Tasks

**Daily**:
- Monitor CloudWatch alarms
- Review application logs for errors

**Weekly**:
- Review cost and usage metrics
- Check for security updates

**Monthly**:
- Update base Docker image (node:18-alpine)
- Review and update dependencies
- Test disaster recovery procedures

### Emergency Contacts

- DevOps Team: [Contact Info]
- AWS Support: [Support Plan Level]
- On-Call: [PagerDuty/etc]

## Related Documentation

- [Main Assessment Plan](plan_jan_13.md) - Complete security assessment
- [API Documentation](docs/api-specification.yaml) - API endpoints
- [Infrastructure Guide](infrastructure/README.md) - CloudFormation details

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-01-13 | Initial ECS deployment with Phase 1 security fixes |
