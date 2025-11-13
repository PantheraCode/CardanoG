#!/bin/bash

# Test script for CardanoPay smart contracts
# Runs all Aiken tests and displays results

set -e

echo "🧪 Testing CardanoPay Smart Contracts..."
echo ""

# Check if Aiken is installed
if ! command -v aiken &> /dev/null; then
    echo "❌ Error: Aiken is not installed"
    echo "Please install Aiken from: https://aiken-lang.org/installation-instructions"
    exit 1
fi

# Run tests
echo "🔍 Running validator tests..."
echo ""

aiken check

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ All tests passed!"
    echo ""
    echo "Test coverage:"
    echo "- Escrow validator: Release, Cancel, Approve"
    echo "- Payroll validator: Distribute, Cancel"
    echo "- Treasury validator: Propose, Approve, Execute"
    echo ""
    echo "🎉 Smart contracts are ready for deployment!"
else
    echo ""
    echo "❌ Tests failed!"
    echo "Please review the error messages above and fix the issues"
    exit 1
fi
