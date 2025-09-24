#!/bin/bash

# Alervio MVP Setup Script
# This script sets up the development environment for the Alervio prototype

echo "🍽️  Setting up Alervio MVP..."
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18.18 or later from https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="18.18.0"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Node.js version $NODE_VERSION is too old. Please install Node.js 18.18 or later."
    exit 1
fi

echo "✅ Node.js version $NODE_VERSION is compatible"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Check if all required shadcn components are present
echo "🔧 Checking shadcn/ui components..."
REQUIRED_COMPONENTS=("button" "card" "input" "label" "checkbox")
MISSING_COMPONENTS=()

for component in "${REQUIRED_COMPONENTS[@]}"; do
    if [ ! -f "src/components/ui/${component}.tsx" ]; then
        MISSING_COMPONENTS+=("$component")
    fi
done

if [ ${#MISSING_COMPONENTS[@]} -gt 0 ]; then
    echo "📋 Installing missing shadcn/ui components: ${MISSING_COMPONENTS[*]}"
    npx shadcn@latest add "${MISSING_COMPONENTS[@]}"
fi

# Create necessary directories if they don't exist
echo "📁 Creating project structure..."
mkdir -p src/components/ui
mkdir -p src/data
mkdir -p src/lib
mkdir -p src/types
mkdir -p src/utils

# Check if lib/utils.ts exists (required by shadcn)
if [ ! -f "src/lib/utils.ts" ]; then
    echo "🔧 Creating utils file..."
    cat > src/lib/utils.ts << 'EOF'
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
EOF
    
    # Install required dependencies for utils
    npm install clsx tailwind-merge
fi

echo ""
echo "🎉 Setup complete!"
echo "=================================="
echo ""
echo "To start the development server:"
echo "  npm run dev"
echo ""
echo "Then open http://localhost:3000 in your browser"
echo ""
echo "📖 For more information, see README.md"
echo ""
echo "🧪 Test the complete entry flow:"
echo "  1. Click 'Get Started'"
echo "  2. Sign up with any email/password"
echo "  3. Complete the profile builder"
echo "  4. Generate your Alervio ID"
echo ""
