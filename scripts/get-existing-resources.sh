#!/bin/bash

# Script to retrieve existing VPC, Subnet, Security Group, and Load Balancer information
# from the dlp-scanner-2-production-cluster

set -e

AWS_REGION="us-west-2"
CLUSTER_NAME="dlp-scanner-2-production-cluster"

echo "Retrieving existing resources for cluster: $CLUSTER_NAME"
echo "================================================================"
echo ""

# Get ECS services in the cluster
echo "📋 Getting ECS services..."
SERVICES=$(aws ecs list-services \
    --cluster "$CLUSTER_NAME" \
    --region "$AWS_REGION" \
    --query 'serviceArns[0]' \
    --output text)

if [[ -z "$SERVICES" || "$SERVICES" == "None" ]]; then
    echo "⚠️  No services found in cluster"
    echo "Please manually provide VPC and networking information"
    exit 1
fi

# Get service details
echo "🔍 Getting service configuration..."
SERVICE_DETAILS=$(aws ecs describe-services \
    --cluster "$CLUSTER_NAME" \
    --services "$SERVICES" \
    --region "$AWS_REGION")

# Extract network configuration
echo "🌐 Extracting network configuration..."
echo ""

VPC_CONFIG=$(echo "$SERVICE_DETAILS" | jq -r '.services[0].networkConfiguration.awsvpcConfiguration')

echo "VPC Configuration:"
echo "=================="
echo "$VPC_CONFIG" | jq '.'
echo ""

# Extract values
SECURITY_GROUPS=$(echo "$VPC_CONFIG" | jq -r '.securityGroups[]')
SUBNETS=$(echo "$VPC_CONFIG" | jq -r '.subnets[]')

echo "Security Groups:"
echo "================"
for sg in $SECURITY_GROUPS; do
    echo "  - $sg"
done
echo ""

echo "Subnets:"
echo "========"
for subnet in $SUBNETS; do
    # Get subnet details
    SUBNET_INFO=$(aws ec2 describe-subnets \
        --subnet-ids "$subnet" \
        --region "$AWS_REGION" \
        --query 'Subnets[0].[SubnetId,VpcId,AvailabilityZone,CidrBlock]' \
        --output text)
    echo "  - $SUBNET_INFO"
done
echo ""

# Get VPC ID from first subnet
VPC_ID=$(aws ec2 describe-subnets \
    --subnet-ids $(echo $SUBNETS | cut -d' ' -f1) \
    --region "$AWS_REGION" \
    --query 'Subnets[0].VpcId' \
    --output text)

echo "VPC ID: $VPC_ID"
echo ""

# Get load balancers
echo "⚖️  Getting load balancers..."
LOAD_BALANCERS=$(echo "$SERVICE_DETAILS" | jq -r '.services[0].loadBalancers[]')

if [[ -n "$LOAD_BALANCERS" && "$LOAD_BALANCERS" != "null" ]]; then
    TARGET_GROUP_ARN=$(echo "$LOAD_BALANCERS" | jq -r '.targetGroupArn')

    echo "Target Group ARN:"
    echo "================="
    echo "  $TARGET_GROUP_ARN"
    echo ""

    # Get load balancer ARN from target group
    LB_ARN=$(aws elbv2 describe-target-groups \
        --target-group-arns "$TARGET_GROUP_ARN" \
        --region "$AWS_REGION" \
        --query 'TargetGroups[0].LoadBalancerArns[0]' \
        --output text)

    echo "Load Balancer ARN:"
    echo "=================="
    echo "  $LB_ARN"
    echo ""

    # Get HTTPS listener
    HTTPS_LISTENER=$(aws elbv2 describe-listeners \
        --load-balancer-arn "$LB_ARN" \
        --region "$AWS_REGION" \
        --query 'Listeners[?Protocol==`HTTPS`].ListenerArn' \
        --output text)

    if [[ -n "$HTTPS_LISTENER" ]]; then
        echo "HTTPS Listener ARN:"
        echo "==================="
        echo "  $HTTPS_LISTENER"
        echo ""
    else
        echo "⚠️  No HTTPS listener found. Looking for HTTP listener..."
        HTTP_LISTENER=$(aws elbv2 describe-listeners \
            --load-balancer-arn "$LB_ARN" \
            --region "$AWS_REGION" \
            --query 'Listeners[?Protocol==`HTTP`].ListenerArn' \
            --output text)
        echo "HTTP Listener ARN:"
        echo "=================="
        echo "  $HTTP_LISTENER"
        echo ""
    fi

    # Get ALB DNS name
    ALB_DNS=$(aws elbv2 describe-load-balancers \
        --load-balancer-arns "$LB_ARN" \
        --region "$AWS_REGION" \
        --query 'LoadBalancers[0].DNSName' \
        --output text)

    echo "ALB DNS Name:"
    echo "============="
    echo "  https://$ALB_DNS"
    echo ""
fi

# Generate parameter file
echo "📝 Generating parameter file..."
echo ""

PARAM_FILE="infrastructure/parameters/ecs-prod-params.json"

cat > "$PARAM_FILE" << EOF
[
  {
    "ParameterKey": "EnvironmentName",
    "ParameterValue": "prod"
  },
  {
    "ParameterKey": "VpcId",
    "ParameterValue": "$VPC_ID"
  },
  {
    "ParameterKey": "PrivateSubnet1Id",
    "ParameterValue": "$(echo $SUBNETS | cut -d' ' -f1)"
  },
  {
    "ParameterKey": "PrivateSubnet2Id",
    "ParameterValue": "$(echo $SUBNETS | cut -d' ' -f2)"
  },
  {
    "ParameterKey": "ECSSecurityGroupId",
    "ParameterValue": "$(echo $SECURITY_GROUPS | head -n1)"
  },
  {
    "ParameterKey": "LoadBalancerArn",
    "ParameterValue": "$LB_ARN"
  },
  {
    "ParameterKey": "LoadBalancerListenerArn",
    "ParameterValue": "${HTTPS_LISTENER:-$HTTP_LISTENER}"
  },
  {
    "ParameterKey": "ECSClusterName",
    "ParameterValue": "$CLUSTER_NAME"
  },
  {
    "ParameterKey": "ContainerImage",
    "ParameterValue": "484336989834.dkr.ecr.us-west-2.amazonaws.com/cti-assessment:latest"
  },
  {
    "ParameterKey": "ContainerPort",
    "ParameterValue": "3000"
  },
  {
    "ParameterKey": "ContainerCpu",
    "ParameterValue": "512"
  },
  {
    "ParameterKey": "ContainerMemory",
    "ParameterValue": "1024"
  },
  {
    "ParameterKey": "DesiredCount",
    "ParameterValue": "2"
  },
  {
    "ParameterKey": "DynamoDBTableName",
    "ParameterValue": "cti-assessments-prod"
  },
  {
    "ParameterKey": "AllowedOrigin",
    "ParameterValue": "https://$ALB_DNS"
  }
]
EOF

echo "✅ Parameter file created: $PARAM_FILE"
echo ""
echo "================================================================"
echo "Next steps:"
echo "1. Review and edit $PARAM_FILE if needed"
echo "2. Ensure DynamoDB table 'cti-assessments-prod' exists"
echo "3. Run: ./scripts/deploy-ecs.sh prod"
echo "================================================================"
