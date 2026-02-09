#!/bin/bash

# CTI Assessment Frontend Build and Deploy Script
# This script builds the React application and deploys it to S3

set -e

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Configuration
ENVIRONMENT="${1:-prod}"
STACK_NAME="cti-assessment-stack-${ENVIRONMENT}"
BUILD_DIR="$PROJECT_ROOT/dist"

echo "🚀 Building and deploying CTI Assessment frontend..."
echo "Environment: $ENVIRONMENT"
echo "Project root: $PROJECT_ROOT"

# Check if deployment info exists
DEPLOYMENT_FILE="$PROJECT_ROOT/infrastructure/deployment-${ENVIRONMENT}.json"
if [[ ! -f "$DEPLOYMENT_FILE" ]]; then
    echo "❌ Deployment file not found: $DEPLOYMENT_FILE"
    echo "Please run the infrastructure deployment script first:"
    echo "  cd infrastructure && ./deploy.sh $ENVIRONMENT"
    exit 1
fi

# Extract deployment info
API_URL=$(cat "$DEPLOYMENT_FILE" | jq -r '.apiUrl')
WEBSITE_BUCKET=$(cat "$DEPLOYMENT_FILE" | jq -r '.websiteBucket')
CLOUDFRONT_URL=$(cat "$DEPLOYMENT_FILE" | jq -r '.cloudFrontUrl')

echo "📋 Deployment Configuration:"
echo "  API URL: $API_URL"
echo "  S3 Bucket: $WEBSITE_BUCKET"
echo "  CloudFront: $CLOUDFRONT_URL"

# Create environment configuration
cd "$PROJECT_ROOT"

# Create .env.local with deployment configuration
cat > .env.local << EOF
# Auto-generated deployment configuration
VITE_API_BASE_URL=$API_URL
VITE_APP_ENVIRONMENT=$ENVIRONMENT
VITE_APP_VERSION=1.0.0
EOF

echo "✅ Environment configuration created"

# Install dependencies if needed
if [[ ! -d "node_modules" ]]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Build the application
echo "🏗️  Building React application..."
npm run build

# Verify build output
if [[ ! -d "$BUILD_DIR" ]]; then
    echo "❌ Build failed - dist directory not found"
    exit 1
fi

echo "📁 Build complete. Contents:"
ls -la "$BUILD_DIR"

# Deploy to S3
echo "☁️  Deploying to S3 bucket: $WEBSITE_BUCKET"

# Upload files with appropriate cache headers
aws s3 sync "$BUILD_DIR" "s3://$WEBSITE_BUCKET" \
    --delete \
    --cache-control "max-age=31536000" \
    --exclude "*.html" \
    --exclude "*.json"

# Upload HTML files with no-cache
aws s3 sync "$BUILD_DIR" "s3://$WEBSITE_BUCKET" \
    --cache-control "no-cache" \
    --exclude "*" \
    --include "*.html" \
    --include "*.json"

# Invalidate CloudFront cache
if [[ "$CLOUDFRONT_URL" != "null" ]]; then
    CLOUDFRONT_ID=$(echo "$CLOUDFRONT_URL" | sed 's|https://||' | sed 's|\.cloudfront\.net||')
    echo "🔄 Invalidating CloudFront cache for distribution: $CLOUDFRONT_ID"
    
    aws cloudfront create-invalidation \
        --distribution-id "$CLOUDFRONT_ID" \
        --paths "/*" > /dev/null
    
    echo "✅ CloudFront cache invalidation initiated"
fi

echo ""
echo "🎉 Deployment completed successfully!"
echo ""
echo "📋 Application URLs:"
echo "  🌐 CloudFront: $CLOUDFRONT_URL"
echo "  🪣 S3 Direct: http://$WEBSITE_BUCKET.s3-website-us-east-1.amazonaws.com"
echo ""
echo "📊 Next Steps:"
echo "1. Test the application at the CloudFront URL"
echo "2. Verify API integration by completing an assessment"
echo "3. Check CloudWatch logs for any errors"
echo "4. Monitor application performance and usage"

# Clean up environment file
rm -f .env.local

echo ""
echo "✅ Frontend deployment completed successfully!"