#!/bin/bash
# deploy.sh - Deploy the Global Banking Infrastructure
#
# Usage: ./scripts/deploy.sh [STACK_NAME]
# Example: ./scripts/deploy.sh dev

set -e

STACK_NAME="${1:-dev}"

echo "╔══════════════════════════════════════════════════════════════════╗"
echo "║  Global Banking Infrastructure - Deployment                      ║"
echo "╠══════════════════════════════════════════════════════════════════╣"
echo "║  Stack: $STACK_NAME                                              ║"
echo "╚══════════════════════════════════════════════════════════════════╝"

# Check prerequisites
echo ""
echo "Checking prerequisites..."

if ! command -v pulumi &> /dev/null; then
    echo "ERROR: Pulumi CLI not found. Install from https://www.pulumi.com/docs/install/"
    exit 1
fi

if ! command -v aws &> /dev/null; then
    echo "ERROR: AWS CLI not found. Install from https://aws.amazon.com/cli/"
    exit 1
fi

if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found. Install from https://nodejs.org/"
    exit 1
fi

echo "  ✓ Pulumi CLI: $(pulumi version)"
echo "  ✓ AWS CLI: $(aws --version | cut -d' ' -f1)"
echo "  ✓ Node.js: $(node --version)"

# Check AWS credentials
echo ""
echo "Checking AWS credentials..."
if ! aws sts get-caller-identity &> /dev/null; then
    echo "ERROR: AWS credentials not configured. Run 'aws configure' first."
    exit 1
fi
echo "  ✓ AWS Account: $(aws sts get-caller-identity --query Account --output text)"

# Install dependencies
echo ""
echo "Installing dependencies..."
npm ci

# Build TypeScript
echo ""
echo "Building TypeScript..."
npm run build

# Select stack
echo ""
echo "Selecting Pulumi stack: $STACK_NAME"
pulumi stack select "$STACK_NAME" 2>/dev/null || pulumi stack init "$STACK_NAME"

# Preview changes
echo ""
echo "Previewing changes..."
pulumi preview

# Confirm deployment
echo ""
read -p "Deploy these changes? (y/n): " confirm
if [[ "$confirm" != "y" ]]; then
    echo "Deployment cancelled."
    exit 2
fi

# Deploy
echo ""
echo "Deploying..."
pulumi up --yes

echo ""
echo "╔══════════════════════════════════════════════════════════════════╗"
echo "║  ✓ Deployment Complete                                          ║"
echo "╚══════════════════════════════════════════════════════════════════╝"
echo ""
echo "Stack outputs:"
pulumi stack output
