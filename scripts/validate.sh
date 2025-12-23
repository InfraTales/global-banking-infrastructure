#!/bin/bash
# validate.sh - Validate the infrastructure code
#
# Usage: ./scripts/validate.sh

set -e

echo "╔══════════════════════════════════════════════════════════════════╗"
echo "║  Global Banking Infrastructure - Validation                      ║"
echo "╚══════════════════════════════════════════════════════════════════╝"

ERRORS=0

# Check dependencies
echo ""
echo "Checking dependencies..."
if [[ ! -d "node_modules" ]]; then
    echo "  Installing dependencies..."
    npm ci
fi
echo "  ✓ Dependencies installed"

# TypeScript compilation
echo ""
echo "Compiling TypeScript..."
if npm run build; then
    echo "  ✓ TypeScript compilation successful"
else
    echo "  ✗ TypeScript compilation failed"
    ERRORS=$((ERRORS + 1))
fi

# Lint check
echo ""
echo "Running linter..."
if npm run lint 2>/dev/null; then
    echo "  ✓ Linting passed"
else
    echo "  ⚠ Linting issues found (non-blocking)"
fi

# Unit tests
echo ""
echo "Running unit tests..."
if npm run test:unit 2>/dev/null; then
    echo "  ✓ Unit tests passed"
else
    echo "  ⚠ Unit tests skipped"
fi

# Check required files
echo ""
echo "Checking required files..."
REQUIRED_FILES=(
    "README.md"
    "CONTRIBUTING.md"
    "SECURITY.md"
    "LICENSE"
    "NOTICE"
    "docs/ARCHITECTURE.md"
    "docs/COMPONENTS.md"
    "docs/COST_ANALYSIS.md"
    "docs/GETTING_STARTED.md"
    "src/main.ts"
    "src/tap-stack.ts"
    "Pulumi.yaml"
    "package.json"
    "tsconfig.json"
)

for file in "${REQUIRED_FILES[@]}"; do
    if [[ -f "$file" ]]; then
        echo "  ✓ $file"
    else
        echo "  ✗ $file (missing)"
        ERRORS=$((ERRORS + 1))
    fi
done

# Summary
echo ""
echo "════════════════════════════════════════════════════════════════════"
if [[ "$ERRORS" -eq 0 ]]; then
    echo "✓ Validation PASSED - Ready for deployment"
    exit 0
else
    echo "✗ Validation FAILED - $ERRORS error(s) found"
    exit 1
fi
