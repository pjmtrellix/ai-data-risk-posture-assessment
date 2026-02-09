#!/bin/bash
# Build script for CTI Assessment Docker image
# Builds for AMD64 platform (AWS ECS target)

set -e

echo "Building CTI Assessment Docker image for AMD64 platform..."

# Build for AMD64 platform (AWS ECS)
docker buildx build \
  --platform linux/amd64 \
  -t cti-assessment:latest \
  --load \
  .

echo "✓ Docker image built successfully for linux/amd64"
echo ""
echo "Next steps:"
echo "1. Tag: docker tag cti-assessment:latest 484336989834.dkr.ecr.us-west-2.amazonaws.com/cti-assessment:latest"
echo "2. Login: aws ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin 484336989834.dkr.ecr.us-west-2.amazonaws.com"
echo "3. Push: docker push 484336989834.dkr.ecr.us-west-2.amazonaws.com/cti-assessment:latest"
