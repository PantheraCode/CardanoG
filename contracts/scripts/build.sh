#!/bin/bash

# Build script for CardanoPay smart contracts
# This script compiles Aiken validators and prepares them for deployment

set -e

echo "🔨 Building CardanoPay Smart Contracts..."
echo ""

# Check if Aiken is installed
if ! command -v aiken &> /dev/null; then
    echo "❌ Error: Aiken is not installed"
    echo "Please install Aiken from: https://aiken-lang.org/installation-instructions"
    exit 1
fi

# Display Aiken version
echo "📦 Aiken version:"
aiken --version
echo ""

# Clean previous build artifacts
echo "🧹 Cleaning previous build artifacts..."
rm -rf plutus.json artifacts/
echo ""

# Build contracts
echo "🔧 Compiling validators..."
aiken build

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Build successful!"
    echo ""
    
    # Display generated artifacts
    echo "📄 Generated artifacts:"
    ls -lh plutus.json
    echo ""
    
    if [ -d "artifacts" ]; then
        echo "📁 Validator artifacts:"
        ls -lh artifacts/
        echo ""
    fi
    
    # Copy plutus.json to backend
    if [ -d "../backend/src/contracts" ]; then
        echo "📋 Copying plutus.json to backend..."
        cp plutus.json ../backend/src/contracts/
        echo "✅ Copied to backend/src/contracts/plutus.json"
    else
        echo "⚠️  Backend contracts directory not found"
        echo "   Create ../backend/src/contracts/ and copy plutus.json manually"
    fi
    
    echo ""
    echo "🎉 Build complete!"
    echo ""
    echo "Next steps:"
    echo "1. Review the generated script addresses above"
    echo "2. Update backend configuration with contract addresses"
    echo "3. Run tests with: npm run test"
    echo "4. See DEPLOYMENT.md for deployment instructions"
else
    echo ""
    echo "❌ Build failed!"
    echo "Please check the error messages above"
    exit 1
fi
