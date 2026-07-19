#!/bin/bash
# RoadPulse Frontend Build & Verification Script

echo "🚀 RoadPulse Frontend - Build Verification"
echo "=========================================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if in frontend directory
if [ ! -f "package.json" ]; then
  echo -e "${RED}❌ Error: package.json not found${NC}"
  echo "Please run this script from the frontend directory"
  exit 1
fi

echo "✅ Found package.json"

# Check Node.js version
if ! command -v node &> /dev/null; then
  echo -e "${RED}❌ Error: Node.js not installed${NC}"
  exit 1
fi

NODE_VERSION=$(node -v)
echo "✅ Node.js version: $NODE_VERSION"

# Check npm version
if ! command -v npm &> /dev/null; then
  echo -e "${RED}❌ Error: npm not installed${NC}"
  exit 1
fi

NPM_VERSION=$(npm -v)
echo "✅ npm version: $NPM_VERSION"

# Check for required files
echo ""
echo "Checking required source files..."

FILES=(
  "src/App.tsx"
  "src/index.tsx"
  "src/Dashboard.tsx"
  "src/useClusterData.ts"
  "src/StatusBadge.tsx"
  "src/CategoryBadge.tsx"
  "src/ReportSubmissionPage.tsx"
)

for file in "${FILES[@]}"; do
  if [ -f "$file" ]; then
    echo -e "${GREEN}✅${NC} $file"
  else
    echo -e "${RED}❌${NC} $file (MISSING)"
  fi
done

# Check for dependencies in package.json
echo ""
echo "Checking dependencies..."

check_dependency() {
  if grep -q "\"$1\"" package.json; then
    echo -e "${GREEN}✅${NC} $1"
  else
    echo -e "${RED}❌${NC} $1 (MISSING)"
  fi
}

check_dependency "react"
check_dependency "react-dom"
check_dependency "react-leaflet"
check_dependency "leaflet"
check_dependency "react-router-dom"
check_dependency "axios"
check_dependency "lucide-react"
check_dependency "typescript"
check_dependency "tailwindcss"

echo ""
echo "Build verification complete!"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Run: npm install"
echo "2. Run: npm start"
echo "3. Visit: http://localhost:3000"
echo ""
