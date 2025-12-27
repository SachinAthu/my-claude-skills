# CLAUDE.md Updater Skill - Installation Guide

## Directory Structure

The skill is organized as a Claude Code plugin with the following structure:

```
claude-md-updater-skill/
├── SKILL.md                 # Skill definition for Claude Code
├── plugin.json              # Plugin configuration and commands
├── README.md                # Project documentation
├── LICENSE.txt              # MIT License
└── scripts/
    ├── update-docs.sh       # Bash wrapper (main CLI)
    └── update-docs.js       # Node.js core logic
```

## Installation Methods

### Method 1: Install as Claude Code Plugin (Recommended)

If you're using Claude Code and have this on GitHub:

```bash
# Add the marketplace
/plugin marketplace add your-username/claude-md-updater

# Install the plugin
/plugin install claude-md-updater
```

Then use natural language requests:

```
Update my CLAUDE.md to match the current codebase
```

### Method 2: Manual Installation in Project

```bash
# Create the skill directory in your project
mkdir -p .claude/skills/claude-md-updater

# Copy all skill files
cp -r SKILL.md plugin.json README.md LICENSE.txt scripts/ \
  .claude/skills/claude-md-updater/

# Update your .claude/plugin.json to include:
cat >> .claude/plugin.json << 'EOF'
{
  "skills": [
    {
      "name": "claude-md-updater",
      "path": "./skills/claude-md-updater"
    }
  ]
}
EOF
```

### Method 3: Standalone Usage (No Plugin Required)

Just copy the scripts to your project root:

```bash
# Copy only the executable scripts
cp claude-md-updater-skill/scripts/update-docs.sh your-project/
cp claude-md-updater-skill/scripts/update-docs.js your-project/

# Make executable
chmod +x your-project/update-docs.sh

# Use directly
cd your-project
./update-docs.sh check
```

## Quick Start

### 1. Verify Installation

```bash
# Check if scripts are accessible
ls -la .claude/skills/claude-md-updater/scripts/

# Or if standalone:
./update-docs.sh --help
```

### 2. Create CLAUDE.md (if needed)

```bash
cat > CLAUDE.md << 'EOF'
# My Project

## Overview
Brief project description.

## Architecture
System design and structure.

## Setup
Installation and configuration steps.

## API Reference
Function and endpoint documentation.

## Examples
Usage examples and code samples.

## Scripts
Available commands and their purposes.
EOF
```

### 3. Check Documentation Status

```bash
./update-docs.sh check

# Or from Claude Code:
docs-check
```

### 4. Review and Sync

```bash
# Preview what would change
./update-docs.sh preview

# Apply updates
./update-docs.sh sync
```

## Configuration

### Customize File Extensions

Edit `scripts/update-docs.js` line 90:

```javascript
scanCodebase(extensions = [
  '.js', '.ts', '.jsx', '.tsx',
  '.py', '.json',
  // Add custom extensions:
  '.go', '.rs', '.rb'
])
```

### Customize Ignored Directories

Edit `scripts/update-docs.js` line 99:

```javascript
const ignoreDirs = [
  'node_modules', '.git', 'dist', 'build', '.next',
  // Add to ignore list:
  'coverage', 'temp', 'custom_folder'
];
```

## Running Commands

### Via CLI Scripts

```bash
# Check status (default)
./update-docs.sh check

# Sync all sections
./update-docs.sh sync

# Sync specific section
./update-docs.sh sync --section "Architecture"

# Preview changes
./update-docs.sh preview

# Generate report
./update-docs.sh diff

# Show help
./update-docs.sh --help
```

### Via Claude Code Commands (if installed as plugin)

```bash
# In Claude Code terminal:
docs-check      # Check which sections need updating
docs-sync       # Sync all sections
docs-preview    # Preview changes
docs-diff       # Generate report
```

### Via Claude Code Chat (if installed as skill)

```
"Update the Architecture section in CLAUDE.md"

"Check if my documentation is synced with the codebase"

"Sync CLAUDE.md with the latest code changes"
```

### Via Node.js Directly

```bash
node scripts/update-docs.js --check
node scripts/update-docs.js --preview
node scripts/update-docs.js --section "API Reference"
```

## Verify Scripts Work

Test that everything is set up correctly:

```bash
# Test bash script
./update-docs.sh --help

# Test Node.js script (requires Node.js)
node scripts/update-docs.js --check

# Test with your CLAUDE.md
./update-docs.sh check
```

## Troubleshooting

### "Command not found: docs-check"

- Ensure plugin is installed: `/plugin install claude-md-updater`
- Check `.claude/plugin.json` includes the skill
- Reload Claude Code

### "Node.js is required but not installed"

- Install Node.js: https://nodejs.org
- Or use bash script only (limited features)
- Check: `node --version`

### "CLAUDE.md not found"

- Create CLAUDE.md in project root
- Or run from correct directory
- Check file exists: `ls -la CLAUDE.md`

### "No code files found"

- Verify code files exist in project
- Check file extensions in configuration
- Files might be in ignored directories

### Scripts not executable

```bash
# Fix permissions
chmod +x update-docs.sh
chmod +x scripts/update-docs.sh
```

## Integration with Your Workflow

### Before Committing Code

```bash
# Check if docs need updating
./update-docs.sh check

# If needed, update and review
./update-docs.sh preview
./update-docs.sh sync
```

### CI/CD Integration

GitHub Actions:

```yaml
name: Check Documentation

on: [pull_request]

jobs:
  docs-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: ./update-docs.sh check
```

### Git Hooks

```bash
# Create pre-commit hook
cat > .git/hooks/pre-commit << 'EOF'
#!/bin/bash
./update-docs.sh check
if [ $? -ne 0 ]; then
  echo "⚠️  Documentation may be outdated"
fi
EOF

chmod +x .git/hooks/pre-commit
```

## File Permissions

Ensure scripts are executable:

```bash
# Check current permissions
ls -la scripts/

# If needed, make executable
chmod +x scripts/update-docs.sh
chmod +x scripts/update-docs.js
```

## Project Structure Template

For best results, organize your project like this:

```
your-project/
├── .claude/
│   ├── skills/
│   │   └── claude-md-updater/      # This skill
│   └── plugin.json
├── src/
│   ├── components/
│   ├── utils/
│   └── core/
├── scripts/
│   └── (other scripts)
├── CLAUDE.md                        # Your docs
├── package.json
└── README.md
```

## Next Steps

1. ✅ Copy skill files to your project
2. ✅ Create or update CLAUDE.md
3. ✅ Run `./update-docs.sh check` to see status
4. ✅ Run `./update-docs.sh preview` to preview changes
5. ✅ Run `./update-docs.sh sync` to update docs
6. ✅ Commit updated CLAUDE.md to git

## Getting Help

- **SKILL.md** - Detailed skill documentation
- **README.md** - Project overview
- **update-docs.sh --help** - Command help
- **plugin.json** - Configuration reference

## Support

If you encounter issues:

1. Check troubleshooting section above
2. Verify Node.js is installed: `node --version`
3. Check file permissions: `ls -la scripts/`
4. Run with verbose output: `bash -x update-docs.sh check`
5. Check CLAUDE.md format (proper markdown headers)

---

**You're all set!** Start keeping your documentation in sync automatically. 🚀
