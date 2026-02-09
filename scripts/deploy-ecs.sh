#!/bin/bash

# CTI Assessment ECS Deployment Script
# Builds Docker image, pushes to ECR, and deploys to ECS

set -e

# Configuration
AWS_REGION="us-west-2"
AWS_ACCOUNT_ID="484336989834"
ECR_REPOSITORY="cti-assessment"
ENVIRONMENT="${1:-prod}"
STACK_NAME="cti-assessment-ecs-${ENVIRONMENT}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

log() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Check prerequisites
log "Checking prerequisites..."

if ! command -v aws &> /dev/null; then
    error "AWS CLI is not installed"
    exit 1
fi

if ! command -v docker &> /dev/null; then
    error "Docker is not installed"
    exit 1
fi

# Check AWS credentials
if ! aws sts get-caller-identity &> /dev/null; then
    error "AWS credentials not configured"
    exit 1
fi

# Verify we're in the correct directory
if [[ ! -f "Dockerfile" ]]; then
    error "Dockerfile not found. Please run this script from the project root."
    exit 1
fi

log "Starting deployment for environment: $ENVIRONMENT"

# Create ECR repository if it doesn't exist
log "Checking ECR repository..."
if ! aws ecr describe-repositories --repository-names "$ECR_REPOSITORY" --region "$AWS_REGION" &> /dev/null; then
    log "Creating ECR repository: $ECR_REPOSITORY"
    aws ecr create-repository \
        --repository-name "$ECR_REPOSITORY" \
        --region "$AWS_REGION" \
        --image-scanning-configuration scanOnPush=true \
        --encryption-configuration encryptionType=AES256
    success "ECR repository created"
else
    log "ECR repository already exists"
fi

# Login to ECR
log "Logging in to ECR..."
aws ecr get-login-password --region "$AWS_REGION" | \
    docker login --username AWS --password-stdin "${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

# Build Docker image
IMAGE_TAG="$(date +%Y%m%d%H%M%S)"
ECR_IMAGE="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPOSITORY}"

log "Building Docker image for AMD64 architecture..."
docker build --platform linux/amd64 -t "${ECR_REPOSITORY}:${IMAGE_TAG}" .

# Tag images
log "Tagging images..."
docker tag "${ECR_REPOSITORY}:${IMAGE_TAG}" "${ECR_IMAGE}:${IMAGE_TAG}"
docker tag "${ECR_REPOSITORY}:${IMAGE_TAG}" "${ECR_IMAGE}:latest"

# Push to ECR
log "Pushing images to ECR..."
docker push "${ECR_IMAGE}:${IMAGE_TAG}"
docker push "${ECR_IMAGE}:latest"

success "Docker image pushed: ${ECR_IMAGE}:${IMAGE_TAG}"

# Update CloudFormation parameter file with new image
PARAMS_FILE="infrastructure/parameters/ecs-${ENVIRONMENT}-params.json"

if [[ ! -f "$PARAMS_FILE" ]]; then
    error "Parameters file not found: $PARAMS_FILE"
    error "Please create it from ecs-prod-params-template.json"
    exit 1
fi

log "Updating parameter file with new image..."
# Update ContainerImage parameter in JSON
jq --arg img "${ECR_IMAGE}:${IMAGE_TAG}" \
   '(.[] | select(.ParameterKey == "ContainerImage") | .ParameterValue) |= $img' \
   "$PARAMS_FILE" > "${PARAMS_FILE}.tmp" && mv "${PARAMS_FILE}.tmp" "$PARAMS_FILE"

# Deploy CloudFormation stack
TEMPLATE_FILE="infrastructure/cloudformation/cti-assessment-ecs-stack.yaml"

log "Deploying CloudFormation stack: $STACK_NAME"

if aws cloudformation describe-stacks \
    --region "$AWS_REGION" \
    --stack-name "$STACK_NAME" &> /dev/null; then

    # Stack exists - update it
    log "Stack exists - creating change set..."

    CHANGE_SET_NAME="update-$(date +%s)"

    aws cloudformation create-change-set \
        --region "$AWS_REGION" \
        --stack-name "$STACK_NAME" \
        --change-set-name "$CHANGE_SET_NAME" \
        --template-body "file://$TEMPLATE_FILE" \
        --parameters "file://$PARAMS_FILE" \
        --capabilities CAPABILITY_NAMED_IAM

    log "Waiting for change set to be created..."
    aws cloudformation wait change-set-create-complete \
        --region "$AWS_REGION" \
        --stack-name "$STACK_NAME" \
        --change-set-name "$CHANGE_SET_NAME"

    # Show changes
    log "Proposed changes:"
    aws cloudformation describe-change-set \
        --region "$AWS_REGION" \
        --stack-name "$STACK_NAME" \
        --change-set-name "$CHANGE_SET_NAME" \
        --query 'Changes[*].{Action:Type,Resource:ResourceChange.LogicalResourceId,Replacement:ResourceChange.Replacement}' \
        --output table

    # Confirm in production
    if [[ "$ENVIRONMENT" == "prod" ]]; then
        read -p "Deploy to PRODUCTION? (yes/no): " -r
        if [[ ! $REPLY =~ ^[Yy][Ee][Ss]$ ]]; then
            log "Deployment cancelled"
            aws cloudformation delete-change-set \
                --region "$AWS_REGION" \
                --stack-name "$STACK_NAME" \
                --change-set-name "$CHANGE_SET_NAME"
            exit 0
        fi
    fi

    # Execute change set
    aws cloudformation execute-change-set \
        --region "$AWS_REGION" \
        --stack-name "$STACK_NAME" \
        --change-set-name "$CHANGE_SET_NAME"

    log "Waiting for stack update to complete..."
    aws cloudformation wait stack-update-complete \
        --region "$AWS_REGION" \
        --stack-name "$STACK_NAME"

else
    # Stack doesn't exist - create it
    log "Creating new stack..."

    aws cloudformation create-stack \
        --region "$AWS_REGION" \
        --stack-name "$STACK_NAME" \
        --template-body "file://$TEMPLATE_FILE" \
        --parameters "file://$PARAMS_FILE" \
        --capabilities CAPABILITY_NAMED_IAM \
        --tags Key=Environment,Value="$ENVIRONMENT" \
               Key=Application,Value=cti-assessment

    log "Waiting for stack creation to complete..."
    aws cloudformation wait stack-create-complete \
        --region "$AWS_REGION" \
        --stack-name "$STACK_NAME"
fi

success "CloudFormation stack deployed successfully!"

# Get outputs
log "Stack outputs:"
aws cloudformation describe-stacks \
    --region "$AWS_REGION" \
    --stack-name "$STACK_NAME" \
    --query 'Stacks[0].Outputs[*].{Key:OutputKey,Value:OutputValue}' \
    --output table

# Get ECS service info
SERVICE_NAME=$(aws cloudformation describe-stacks \
    --region "$AWS_REGION" \
    --stack-name "$STACK_NAME" \
    --query 'Stacks[0].Outputs[?OutputKey==`ServiceName`].OutputValue' \
    --output text)

log ""
success "Deployment completed successfully!"
log ""
log "📦 Image: ${ECR_IMAGE}:${IMAGE_TAG}"
log "🚀 Service: $SERVICE_NAME"
log "📊 CloudWatch Logs: /ecs/cti-assessment-${ENVIRONMENT}"
log ""
log "To view service status:"
log "  aws ecs describe-services --cluster dlp-scanner-2-production-cluster --services $SERVICE_NAME --region $AWS_REGION"
log ""
log "To view logs:"
log "  aws logs tail /ecs/cti-assessment-${ENVIRONMENT} --follow --region $AWS_REGION"
