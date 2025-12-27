---
name: claude-md-updater
description: Automatically sync CLAUDE.md documentation sections with current codebase - includes executable scripts for checking, previewing, and updating docs
---

# CLAUDE.md Updater Skill

This skill helps keep your CLAUDE.md documentation in sync with your actual codebase by automatically detecting sections, scanning code, comparing them, and updating documentation.

## Quick Start

The skill includes two executable scripts:

- **update-docs.sh** - Main bash wrapper for all operations
- **update-docs.js** - Node.js implementation with core logic

Use them directly or reference this skill in Claude Code for guided updates.

## Usage

### Via Bash Script

```bash
# Check which sections need updating
./update-docs.sh check

# Preview changes without applying them
./update-docs.sh preview

# Sync all sections with codebase
./update-docs.sh sync

# Sync specific section
./update-docs.sh sync --section "Architecture"

# Generate change report
./update-docs.sh diff

# Show help
./update-docs.sh --help
```

### Via Node.js Script

```bash
# Check for updates
node update-docs.js --check

# Preview changes
node update-docs.js --preview

# Target specific section
node update-docs.js --section "API Reference"
```

### Via Claude Code

When this skill is installed as a Claude Code plugin, you can request documentation updates naturally:

```
Update my CLAUDE.md to match the current codebase
```

```
Check which sections in CLAUDE.md are outdated
```

```
Sync the Architecture section with the latest code
```

## How It Works

### 1. Section Detection
- Reads CLAUDE.md and extracts all markdown sections (##, ###, ####)
- Tracks section titles, content, and line numbers
- Handles nested sections correctly

### 2. Codebase Scanning
- Walks through project directory recursively
- Identifies code files (.js, .ts, .jsx, .tsx, .py, .json)
- Ignores: node_modules, .git, dist, build, .next
- Extracts code snippets and metadata

### 3. Comparison
- Matches section titles to code filenames
- Checks if documented code appears in actual files
- Identifies sections with outdated or missing information
- Calculates relevance scores

### 4. Reporting
Shows status for each section:
- **✓ Synced**: Documentation matches codebase
- **! Outdated**: Code changed but docs haven't been updated
- **- Not Found**: No matching code files in project

### 5. Updates
- Applies changes to CLAUDE.md
- Preserves formatting and structure
- Creates automatic backups (.backup file)
- Maintains line numbers for accurate references

## CLAUDE.md Structure

Your CLAUDE.md should have clear sections using markdown headers:

```markdown
# Project Name

## Overview
Description of the project...

## Architecture
System design and structure...

## API Reference
Functions, classes, endpoints...

## Configuration
Setup and environment options...

## Examples
Code examples and usage patterns...

## Scripts
Available commands and their purposes...
```

## Installation

### Option 1: Install from GitHub (Claude Code)

```bash
/plugin marketplace add your-username/claude-md-updater
/plugin install claude-md-updater
```

### Option 2: Manual Installation

1. Copy skill folder to your project:
```bash
mkdir -p .claude/skills/claude-md-updater
cp -r SKILL.md scripts/ .claude/skills/claude-md-updater/
```

2. Add to `.claude/plugin.json`:
```json
{
  "skills": [
    {
      "name": "claude-md-updater",
      "path": "./skills/claude-md-updater"
    }
  ]
}
```

### Option 3: Standalone Scripts

Just copy the scripts to your project root:
```bash
cp update-docs.sh update-docs.js your-project/
chmod +x your-project/update-docs.sh
```

## Examples

### Check Status

```bash
$ ./update-docs.sh check

📋 Parsing CLAUDE.md...
✓ Found 6 sections

🔍 Scanning codebase...
✓ Found 32 code files

⚖️  Comparing sections with codebase...

✓ Overview                       → Synced
! Architecture                   → Needs Update
✓ API Reference                  → Synced
! Configuration                  → Needs Update
✓ Examples                       → Synced
✓ Scripts                        → Synced

📊 Summary:
✓ Synced: 4
! Outdated: 2
- Not found: 0
```

### Preview Changes

```bash
$ ./update-docs.sh preview

💡 Update Suggestions:

📝 Section: "Architecture"
   File: src/core/architecture.ts
   Action: Review and update with current code

📝 Section: "Configuration"
   File: config.json
   Action: Sync environment options
```

### Sync Specific Section

```bash
$ ./update-docs.sh sync --section "Architecture"

🔄 Syncing CLAUDE.md with codebase...

! Architecture                   → Needs Update
  📄 Referenced: src/architecture.ts

✓ CLAUDE.md updated successfully
```

## Preserve Custom Sections

Prevent auto-updates on specific sections with HTML comments:

```markdown
<!-- PRESERVE -->
## Custom Section
This content will never be auto-updated
even when running docs-sync
<!-- END PRESERVE -->

## Next Section
This will be updated normally...
```

## Configuration

### Supported File Extensions

By default, the updater scans:
- `.js`, `.ts`, `.jsx`, `.tsx` - JavaScript/TypeScript
- `.py` - Python
- `.json` - JSON config files

Modify in update-docs.js:
```javascript
scanCodebase(extensions = [
  '.js', '.ts', '.jsx', '.tsx',
  '.py', '.json', '.go', '.rs' // Add more
])
```

### Ignore Directories

By default, ignores:
- `node_modules`, `.git`, `dist`, `build`, `.next`

Modify in update-docs.js:
```javascript
const ignoreDirs = [
  'node_modules', '.git', 'dist', 'build', '.next',
  'coverage', 'temp', 'your_custom_dir'
];
```

## Advanced Usage

### Integrate with Git Hooks

Add to `.git/hooks/pre-commit`:
```bash
#!/bin/bash
./update-docs.sh check
if [ $? -ne 0 ]; then
  echo "⚠️  Documentation may be outdated"
  exit 1
fi
```

### CI/CD Integration

GitHub Actions example:
```yaml
- name: Check documentation
  run: ./update-docs.sh check
  
- name: Fail if outdated
  if: failure()
  run: exit 1
```

### Automated Weekly Checks

Cron job:
```bash
0 0 * * 1 cd /path/to/project && ./update-docs.sh check >> docs-check.log
```

### Custom Matching Logic

Extend `findRelevantCode()` in update-docs.js:
```javascript
// Match by function/class names
if (content.includes(`function ${searchTerm}`)) {
  matches.push({ file, content, score: 10 });
}
```

## Troubleshooting

### "CLAUDE.md not found"
- Ensure CLAUDE.md exists in project root
- Run from correct directory

### "Node.js is required"
- Install from https://nodejs.org
- Or use bash-only version (limited features)

### Sections not detected
- Headers must use proper markdown: `## Section`
- No spaces before `#` symbols
- Avoid `###` inside code blocks

### Code files not found
- Check file extensions are in the list
- Verify files aren't in ignored directories
- Files must be readable

### Changes not applied
- Review preview output first
- Check CLAUDE.md.backup for previous version
- Use --force flag if needed

## Scripts Reference

### update-docs.sh
Main bash wrapper providing:
- Colored output for better readability
- Error handling and validation
- File management (backups, stats)
- Command routing and help system

**Location**: `scripts/update-docs.sh`
**Requires**: Bash 4+, Node.js (for sync operations)

### update-docs.js
Core logic implementation providing:
- CLAUDE.md parsing and section extraction
- Recursive codebase directory walking
- File content analysis and matching
- Update generation and application

**Location**: `scripts/update-docs.js`
**Requires**: Node.js 12+
**Dependencies**: None (uses only built-in Node.js modules)

## Best Practices

1. **Run checks regularly** - Include in code review process
2. **Review changes** - Always preview before syncing
3. **Commit separately** - Update docs in dedicated commits
4. **Clear headers** - Use consistent, descriptive section names
5. **Link to code** - Reference specific files in documentation
6. **Keep examples** - Update code samples when implementation changes
7. **Version control** - Commit CLAUDE.md to git
8. **Timestamps** - Add last-updated dates in critical sections

## For Claude Code Users

When requesting documentation updates, be specific:

✅ Good: "Update the Architecture section to match src/core/*.ts files"
✅ Good: "Check which sections in CLAUDE.md are outdated"
✅ Good: "Sync all documentation with the latest codebase"

❌ Less useful: "Update docs"
❌ Too vague: "Check the documentation"

## Limitations

- Works with text-based markdown only
- Compares based on filenames and content snippets
- Requires clear markdown header hierarchy
- Complex nested structures need manual review
- Binary formats not supported

## Contributing

To improve this skill:

1. Modify update-docs.js for different comparison logic
2. Extend update-docs.sh with new commands
3. Add custom validation rules
4. Create hooks for pre/post update actions

## License

This skill is provided as-is for keeping documentation synchronized with codebases.

## Related Skills

- **web-artifacts-builder** - Create interactive documentation
- **docx** - Generate Word documents from CLAUDE.md
- **pdf** - Create PDF documentation from CLAUDE.md
- **skill-creator** - Create custom skills to extend this one

---

