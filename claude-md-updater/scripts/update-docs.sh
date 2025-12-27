#!/bin/bash

# CLAUDE.md Updater - Bash Wrapper
# Integrates with Claude Code to update CLAUDE.md files
# 
# Usage:
#   ./update-docs.sh [check|sync|preview] [--section "Name"]

set -e

CLAUDE_MD="./CLAUDE.md"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NODE_SCRIPT="$SCRIPT_DIR/update-docs.js"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if CLAUDE.md exists
check_file() {
  if [ ! -f "$CLAUDE_MD" ]; then
    echo -e "${RED}❌ CLAUDE.md not found in current directory${NC}"
    exit 1
  fi
}

# Print header
print_header() {
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
  echo -e "${BLUE}  CLAUDE.md Documentation Updater${NC}"
  echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}\n"
}

# Check documentation status
check_docs() {
  echo -e "${YELLOW}📋 Checking documentation status...${NC}\n"
  
  # Count sections
  section_count=$(grep -c "^## " "$CLAUDE_MD" 2>/dev/null || echo "0")
  echo -e "${GREEN}✓ Found $section_count main sections${NC}"
  
  # List sections
  echo -e "\n${BLUE}Sections in CLAUDE.md:${NC}"
  grep "^##[^#]" "$CLAUDE_MD" | sed 's/^## /  • /' | head -20
  
  if [ "$section_count" -gt 20 ]; then
    echo "  ... and $(($section_count - 20)) more"
  fi
}

# Sync documentation (compare with codebase)
sync_docs() {
  echo -e "${YELLOW}🔄 Syncing CLAUDE.md with codebase...${NC}\n"
  
  # Check if Node.js is available
  if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is required but not installed${NC}"
    echo -e "${YELLOW}Please install Node.js or use the Python version${NC}"
    exit 1
  fi
  
  # Run Node script
  if [ -f "$NODE_SCRIPT" ]; then
    node "$NODE_SCRIPT" "$@"
  else
    echo -e "${RED}❌ update-docs.js not found${NC}"
    exit 1
  fi
}

# Generate diff report
generate_diff() {
  echo -e "${YELLOW}📊 Generating change report...${NC}\n"
  
  # Create backup
  cp "$CLAUDE_MD" "${CLAUDE_MD}.backup"
  echo -e "${GREEN}✓ Created backup: ${CLAUDE_MD}.backup${NC}\n"
  
  # Show file stats
  echo -e "${BLUE}Current stats:${NC}"
  echo "  Lines: $(wc -l < "$CLAUDE_MD")"
  echo "  Size: $(du -h "$CLAUDE_MD" | cut -f1)"
  echo "  Last modified: $(date -r "$CLAUDE_MD" '+%Y-%m-%d %H:%M:%S')"
}

# Help message
show_help() {
  cat << EOF
${BLUE}CLAUDE.md Updater - Keep your documentation in sync with code${NC}

${YELLOW}Usage:${NC}
  ./update-docs.sh [command] [options]

${YELLOW}Commands:${NC}
  check      - Check which sections need updating (default)
  sync       - Sync CLAUDE.md with current codebase
  preview    - Preview changes without applying them
  diff       - Show change statistics and create backup

${YELLOW}Options:${NC}
  --section "Name"  - Update specific section only
  --help           - Show this help message
  --force          - Force update without confirmation

${YELLOW}Examples:${NC}
  # Check what needs updating
  ./update-docs.sh check

  # Sync all sections
  ./update-docs.sh sync

  # Update specific section
  ./update-docs.sh sync --section "Architecture"

  # Preview changes
  ./update-docs.sh preview

${YELLOW}Tips:${NC}
  • Run 'check' first to see what needs updating
  • Use 'preview' to review changes before applying
  • Backups are created automatically
  • Mark sections with <!-- PRESERVE --> to keep them

${BLUE}Need help?${NC}
  Check the CLAUDE_MD_UPDATER skill documentation
EOF
}

# Main execution
main() {
  local command="${1:-check}"
  shift || true
  
  print_header
  check_file
  
  case "$command" in
    check)
      check_docs
      ;;
    sync)
      sync_docs "$@"
      ;;
    preview)
      echo -e "${YELLOW}👁️  Preview mode - no changes will be applied${NC}\n"
      sync_docs --preview "$@"
      ;;
    diff)
      generate_diff
      ;;
    --help|-h|help)
      show_help
      ;;
    *)
      echo -e "${RED}❌ Unknown command: $command${NC}"
      show_help
      exit 1
      ;;
  esac
  
  echo -e "\n${GREEN}✅ Done!${NC}\n"
}

# Run main function with all arguments
main "$@"
