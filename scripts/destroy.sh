#!/bin/bash
# destroy.sh - Destroy the Global Banking Infrastructure
#
# Usage: ./scripts/destroy.sh [STACK_NAME]
# Example: ./scripts/destroy.sh dev
#
# WARNING: This will delete all resources. Data will be lost.

set -e

STACK_NAME="${1:-dev}"

echo "╔══════════════════════════════════════════════════════════════════╗"
echo "║  ⚠️  Global Banking Infrastructure - DESTROY                     ║"
echo "╠══════════════════════════════════════════════════════════════════╣"
echo "║  Stack: $STACK_NAME                                              ║"
echo "║                                                                  ║"
echo "║  WARNING: This will DELETE all resources!                        ║"
echo "║  All data will be PERMANENTLY LOST.                              ║"
echo "╚══════════════════════════════════════════════════════════════════╝"

# Confirm destruction
echo ""
read -p "Are you SURE you want to destroy all resources? (type 'yes' to confirm): " confirm
if [[ "$confirm" != "yes" ]]; then
    echo "Destruction cancelled."
    exit 2
fi

# Double confirm for production
if [[ "$STACK_NAME" == "prod" || "$STACK_NAME" == "production" ]]; then
    echo ""
    echo "⚠️  You are about to destroy PRODUCTION!"
    read -p "Type the stack name to confirm: " confirm_name
    if [[ "$confirm_name" != "$STACK_NAME" ]]; then
        echo "Stack name mismatch. Destruction cancelled."
        exit 2
    fi
fi

# Select stack
echo ""
echo "Selecting Pulumi stack: $STACK_NAME"
pulumi stack select "$STACK_NAME"

# Destroy
echo ""
echo "Destroying resources..."
pulumi destroy --yes

echo ""
echo "╔══════════════════════════════════════════════════════════════════╗"
echo "║  ✓ Destruction Complete                                         ║"
echo "╚══════════════════════════════════════════════════════════════════╝"
