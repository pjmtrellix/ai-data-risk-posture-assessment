#!/bin/bash
# Complete deployment script for CTI Assessment to AWS ECS
# Handles versioning, building, pushing, and ECS deployment

set -e

# Configuration
AWS_REGION="us-west-2"
ECR_REGISTRY="484336989834.dkr.ecr.us-west-2.amazonaws.com"
ECR_REPOSITORY="cti-assessment"
ECS_CLUSTER="cti-assessment-cluster-prod"
ECS_SERVICE="cti-assessment-prod"

# Generate version tag (timestamp-based)
VERSION_TAG=$(date +%Y%m%d-%H%M%S)
echo "🏷️  Version tag: ${VERSION_TAG}"

# Step 1: Build frontend
echo ""
echo "📦 Building frontend..."
npm run build
echo "✓ Frontend built successfully"

# Step 2: Build Docker image for AMD64 (AWS ECS platform)
echo ""
echo "🐳 Building Docker image for linux/amd64..."
docker buildx build \
  --platform linux/amd64 \
  -t cti-assessment:${VERSION_TAG} \
  -t cti-assessment:latest \
  --load \
  .
echo "✓ Docker image built successfully"

# Step 3: Tag for ECR
echo ""
echo "🏷️  Tagging image for ECR..."
docker tag cti-assessment:${VERSION_TAG} ${ECR_REGISTRY}/${ECR_REPOSITORY}:${VERSION_TAG}
docker tag cti-assessment:${VERSION_TAG} ${ECR_REGISTRY}/${ECR_REPOSITORY}:production
echo "✓ Image tagged: ${ECR_REGISTRY}/${ECR_REPOSITORY}:${VERSION_TAG}"
echo "✓ Image tagged: ${ECR_REGISTRY}/${ECR_REPOSITORY}:production"

# Step 4: Login to ECR
echo ""
echo "🔐 Logging in to ECR..."
aws ecr get-login-password --region ${AWS_REGION} | \
  docker login --username AWS --password-stdin ${ECR_REGISTRY}
echo "✓ Logged in to ECR"

# Step 5: Push to ECR (both tags)
echo ""
echo "⬆️  Pushing image to ECR..."
echo "   Pushing version tag: ${VERSION_TAG}..."
docker push ${ECR_REGISTRY}/${ECR_REPOSITORY}:${VERSION_TAG}
echo "   Pushing production tag..."
docker push ${ECR_REGISTRY}/${ECR_REPOSITORY}:production
echo "✓ Images pushed successfully"

# Step 6: Update ECS service
echo ""
echo "🚀 Deploying to ECS..."
aws ecs update-service \
  --cluster ${ECS_CLUSTER} \
  --service ${ECS_SERVICE} \
  --force-new-deployment \
  --region ${AWS_REGION} \
  --output json | jq -r '.service.deployments[0] | "Deployment ID: \(.id)\nStatus: \(.status)\nDesired Count: \(.desiredCount)"'

echo ""
echo "✅ Deployment initiated successfully!"
echo ""
echo "📊 Deployment Details:"
echo "   Version: ${VERSION_TAG}"
echo "   Cluster: ${ECS_CLUSTER}"
echo "   Service: ${ECS_SERVICE}"
echo "   Region: ${AWS_REGION}"
echo ""
echo "🔍 Monitor deployment with:"
echo "   aws ecs describe-services --cluster ${ECS_CLUSTER} --services ${ECS_SERVICE} --region ${AWS_REGION}"
echo ""
echo "📝 View logs with:"
echo "   aws logs tail /ecs/cti-assessment-prod --follow --region ${AWS_REGION}"
