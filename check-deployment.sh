#!/bin/bash
# Check ECS deployment status for CTI Assessment
# Provides comprehensive deployment health check

set -e

# Configuration
AWS_REGION="us-west-2"
ECS_CLUSTER="cti-assessment-cluster-prod"
ECS_SERVICE="cti-assessment-prod"
ALB_DNS="cti-assessment-alb-prod-1234567890.us-west-2.elb.amazonaws.com"  # Update with your actual ALB DNS

echo "🔍 Checking CTI Assessment Deployment Status"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# 1. Check Service Status
echo "📊 SERVICE STATUS:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
aws ecs describe-services \
  --cluster ${ECS_CLUSTER} \
  --services ${ECS_SERVICE} \
  --region ${AWS_REGION} \
  --query 'services[0].{
    Status: status,
    DesiredCount: desiredCount,
    RunningCount: runningCount,
    PendingCount: pendingCount,
    LastEvent: events[0].message
  }' \
  --output table

echo ""

# 2. Check Active Deployments
echo "🚀 ACTIVE DEPLOYMENTS:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
aws ecs describe-services \
  --cluster ${ECS_CLUSTER} \
  --services ${ECS_SERVICE} \
  --region ${AWS_REGION} \
  --query 'services[0].deployments[*].{
    Status: status,
    DesiredCount: desiredCount,
    RunningCount: runningCount,
    PendingCount: pendingCount,
    CreatedAt: createdAt,
    TaskDefinition: taskDefinition
  }' \
  --output table

echo ""

# 3. Check Running Tasks
echo "📦 RUNNING TASKS:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
TASK_ARNS=$(aws ecs list-tasks \
  --cluster ${ECS_CLUSTER} \
  --service-name ${ECS_SERVICE} \
  --region ${AWS_REGION} \
  --desired-status RUNNING \
  --query 'taskArns' \
  --output text)

if [ -z "$TASK_ARNS" ]; then
  echo "⚠️  No running tasks found!"
else
  aws ecs describe-tasks \
    --cluster ${ECS_CLUSTER} \
    --tasks ${TASK_ARNS} \
    --region ${AWS_REGION} \
    --query 'tasks[*].{
      TaskID: taskArn,
      Status: lastStatus,
      HealthStatus: healthStatus,
      StartedAt: startedAt,
      CPU: cpu,
      Memory: memory
    }' \
    --output table
fi

echo ""

# 4. Check Task Container Details
echo "🐳 CONTAINER DETAILS:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
if [ -n "$TASK_ARNS" ]; then
  FIRST_TASK=$(echo $TASK_ARNS | awk '{print $1}')
  aws ecs describe-tasks \
    --cluster ${ECS_CLUSTER} \
    --tasks ${FIRST_TASK} \
    --region ${AWS_REGION} \
    --query 'tasks[0].containers[*].{
      Name: name,
      Status: lastStatus,
      HealthStatus: healthStatus,
      Image: image,
      ExitCode: exitCode
    }' \
    --output table

  echo ""
  echo "📝 Task Definition Details:"
  TASK_DEF=$(aws ecs describe-tasks \
    --cluster ${ECS_CLUSTER} \
    --tasks ${FIRST_TASK} \
    --region ${AWS_REGION} \
    --query 'tasks[0].taskDefinitionArn' \
    --output text)

  aws ecs describe-task-definition \
    --task-definition ${TASK_DEF} \
    --region ${AWS_REGION} \
    --query 'taskDefinition.containerDefinitions[0].{
      Image: image,
      CPU: cpu,
      Memory: memory,
      Environment: environment
    }' \
    --output json | jq -r '. | "  Image: \(.Image)\n  CPU: \(.CPU)\n  Memory: \(.Memory)"'
fi

echo ""

# 5. Check Recent Service Events
echo "📋 RECENT SERVICE EVENTS (Last 5):"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
aws ecs describe-services \
  --cluster ${ECS_CLUSTER} \
  --services ${ECS_SERVICE} \
  --region ${AWS_REGION} \
  --query 'services[0].events[:5].[createdAt,message]' \
  --output table

echo ""

# 6. Get Latest Container Image
echo "🏷️  LATEST IMAGE IN ECR:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
aws ecr describe-images \
  --repository-name cti-assessment \
  --region ${AWS_REGION} \
  --query 'sort_by(imageDetails,& imagePushedAt)[-1].{
    PushedAt: imagePushedAt,
    Tags: imageTags,
    Digest: imageDigest
  }' \
  --output table

echo ""

# 7. Health Check Summary
echo "✅ DEPLOYMENT HEALTH SUMMARY:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

SERVICE_STATUS=$(aws ecs describe-services \
  --cluster ${ECS_CLUSTER} \
  --services ${ECS_SERVICE} \
  --region ${AWS_REGION} \
  --query 'services[0]')

DESIRED=$(echo $SERVICE_STATUS | jq -r '.desiredCount')
RUNNING=$(echo $SERVICE_STATUS | jq -r '.runningCount')
PENDING=$(echo $SERVICE_STATUS | jq -r '.pendingCount')
DEPLOYMENT_COUNT=$(echo $SERVICE_STATUS | jq -r '.deployments | length')

echo "  Desired Tasks: ${DESIRED}"
echo "  Running Tasks: ${RUNNING}"
echo "  Pending Tasks: ${PENDING}"
echo "  Active Deployments: ${DEPLOYMENT_COUNT}"
echo ""

if [ "$RUNNING" -eq "$DESIRED" ] && [ "$DEPLOYMENT_COUNT" -eq "1" ]; then
  echo "  ✅ Deployment is HEALTHY and STABLE"
  echo "  ✅ All tasks are running"
elif [ "$PENDING" -gt "0" ]; then
  echo "  ⏳ Deployment is IN PROGRESS"
  echo "  ⏳ Waiting for new tasks to start..."
elif [ "$RUNNING" -lt "$DESIRED" ]; then
  echo "  ⚠️  WARNING: Not all tasks are running"
  echo "  ⚠️  Check events and logs above"
else
  echo "  ℹ️  Deployment status unclear - check details above"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📚 Additional Commands:"
echo ""
echo "  View live logs:"
echo "    aws logs tail /ecs/cti-assessment-prod --follow --region ${AWS_REGION}"
echo ""
echo "  Watch deployment progress:"
echo "    watch -n 5 'aws ecs describe-services --cluster ${ECS_CLUSTER} --services ${ECS_SERVICE} --region ${AWS_REGION} --query \"services[0].{Running:runningCount,Desired:desiredCount,Pending:pendingCount}\"'"
echo ""
echo "  Test application health:"
echo "    curl -I http://${ALB_DNS}/health"
echo ""
