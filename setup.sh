#!/bin/bash

# BugTracker - Quick Setup Script
# Usage: ./setup.sh [backend|frontend|all]

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

print_header() {
  echo ""
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}  BugTracker Setup${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo ""
}

setup_backend() {
  echo -e "${YELLOW}▶ Setting up .NET 5 backend...${NC}"
  cd "$SCRIPT_DIR/backend"

  if ! command -v dotnet &> /dev/null; then
    echo -e "${RED}✗ .NET SDK not found. Install from: https://dotnet.microsoft.com/download/dotnet/5.0${NC}"
    exit 1
  fi

  DOTNET_VERSION=$(dotnet --version)
  echo -e "${GREEN}✓ .NET $DOTNET_VERSION found${NC}"

  echo "  Restoring NuGet packages..."
  dotnet restore --nologo -v quiet

  echo "  Building project..."
  dotnet build --nologo -v quiet -c Debug

  echo -e "${GREEN}✓ Backend ready!${NC}"
  echo -e "  Run with: ${BLUE}cd backend && dotnet run${NC}"
  echo -e "  API:       ${BLUE}http://localhost:5000${NC}"
  echo -e "  Swagger:   ${BLUE}http://localhost:5000/swagger${NC}"
}

setup_frontend() {
  echo -e "${YELLOW}▶ Setting up Angular 13 frontend...${NC}"
  cd "$SCRIPT_DIR/frontend"

  if ! command -v node &> /dev/null; then
    echo -e "${RED}✗ Node.js not found. Install from: https://nodejs.org${NC}"
    exit 1
  fi

  NODE_VERSION=$(node --version)
  echo -e "${GREEN}✓ Node $NODE_VERSION found${NC}"

  if ! command -v npm &> /dev/null; then
    echo -e "${RED}✗ npm not found.${NC}"
    exit 1
  fi

  echo "  Installing npm packages..."
  npm install --silent

  echo -e "${GREEN}✓ Frontend ready!${NC}"
  echo -e "  Run with: ${BLUE}cd frontend && npm start${NC}"
  echo -e "  App:       ${BLUE}http://localhost:4200${NC}"
}

print_credentials() {
  echo ""
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}  Demo Credentials${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  printf "  %-20s %-30s %s\n" "Role" "Email" "Password"
  echo "  ─────────────────────────────────────────────────────"
  printf "  %-20s %-30s %s\n" "Admin"           "admin@bugtracker.com"    "Admin@123"
  printf "  %-20s %-30s %s\n" "Triage Engineer" "triage@bugtracker.com"   "Triage@123"
  printf "  %-20s %-30s %s\n" "Developer"       "dev@bugtracker.com"      "Dev@123"
  printf "  %-20s %-30s %s\n" "QA Engineer"     "qa@bugtracker.com"       "QA@123"
  printf "  %-20s %-30s %s\n" "Reporter"        "reporter@bugtracker.com" "Reporter@123"
  printf "  %-20s %-30s %s\n" "Project Manager" "pm@bugtracker.com"       "PM@123"
  echo ""
}

print_header

TARGET="${1:-all}"

case $TARGET in
  backend)
    setup_backend
    ;;
  frontend)
    setup_frontend
    ;;
  all)
    setup_backend
    echo ""
    setup_frontend
    ;;
  *)
    echo "Usage: ./setup.sh [backend|frontend|all]"
    exit 1
    ;;
esac

print_credentials

echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  ✓ Setup complete!${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  Start backend:  cd backend && dotnet run"
echo "  Start frontend: cd frontend && npm start"
echo ""
