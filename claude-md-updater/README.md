# CLAUDE.md Updater Skill

A Claude Code skill that automatically keeps your CLAUDE.md documentation in sync with your codebase.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Claude Code Compatible](https://img.shields.io/badge/Claude%20Code-Compatible-blue)](https://github.com/anthropics/claude-code)

## Features

✨ **Automatic Section Detection** - Parses all markdown sections in CLAUDE.md
🔍 **Smart Codebase Scanning** - Finds and analyzes relevant code files  
⚖️ **Intelligent Comparison** - Detects which sections are out of sync
📊 **Detailed Reporting** - Shows exact status of each section
💾 **Safe Updates** - Creates backups before modifying anything
🎯 **Selective Updates** - Update specific sections or all at once
👁️ **Preview Mode** - Review changes before applying them

## Quick Start

### Installation via Claude Code

```bash
/plugin marketplace add your-username/claude-md-updater
/plugin install claude-md-updater
```

### Standalone Installation

```bash
# Clone or download the skill
git clone https://github.com/yourusername/claude-md-updater.git

# Copy to your project
cp -r claude-md-updater .claude/skills/

# Or use directly
cd claude-md-updater
chmod +x scripts/update-docs.sh
```

## Usage

### Check Documentation Status

```bash
./scripts/update-docs.sh check
```

Shows which sections are synced, outdated, or need attention.

### Sync with Codebase

```bash
./scripts/update-docs.sh sync
```

Updates all sections that are out of sync with actual code.

### Preview Changes

```bash
./scripts/update-docs.sh preview
```

Shows what would change without applying updates.

### Update Specific Section

```bash
./scripts/update-docs.sh sync --section "Architecture"
```

### Generate Report

```bash
./scripts/update-docs.sh diff
```

Shows statistics and creates a backup file.

### Get Help

```bash
./scripts/update-docs.sh --help
```

## How It Works

1. **Parse** - Reads CLAUDE.md and extracts all sections
2. **Scan** - Walks through codebase finding relevant files
3. **Compare** - Matches sections to code and detects differences
4. **Report** - Shows status: ✓ Synced, ! Outdated, - Not Found
5. **Update** - Applies changes while preserving formatting

## Example Output

```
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

## CLAUDE.md Structure

Your CLAUDE.md should use clear markdown headers:

```markdown
# Project Name

## Overview
Description of the project...

## Architecture
System design and structure...

## API Reference
Functions, classes, endpoints...

## Configuration
Setup options...

## Examples
Code examples...

## Scripts
Available commands...
```

## Scripts Included

### update-docs.sh
Bash wrapper providing:
- Colored console output
- Error handling
- Command routing
- File management

**Requires**: Bash 4+, Node.js (for sync operations)

### update-docs.js
Core logic providing:
- CLAUDE.md parsing
- Codebase scanning
- File comparison
- Update generation

**Requires**: Node.js 12+
**Dependencies**: None (built-in modules only)

## Configuration

### Custom File Extensions

Edit `scripts/update-docs.js` around line 90:

```javascript
scanCodebase(extensions = [
  '.js', '.ts', '.jsx', '.tsx',
  '.py', '.json', '.go', '.rs'  // Add more
])
```

### Ignore Directories

Edit `scripts/update-docs.js` around line 99:

```javascript
const ignoreDirs = [
  'node_modules', '.git', 'dist', 'build', '.next',
  'coverage', 'temp', 'your_dir'  // Add more
];
```

## Preserve Custom Sections

Prevent auto-updates on specific sections:

```markdown
<!-- PRESERVE -->
## Manual Section
This won't be auto-updated
<!-- END PRESERVE -->
```

## Integration Examples

### Git Pre-Commit Hook

Add to `.git/hooks/pre-commit`:

```bash
#!/bin/bash
./scripts/update-docs.sh check
if [ $? -ne 0 ]; then
  echo "⚠️  Documentation may be outdated"
  exit 1
fi
```

### GitHub Actions

```yaml
- name: Check documentation
  run: ./scripts/update-docs.sh check

- name: Fail if outdated
  if: failure()
  run: exit 1
```

### Cron Job (Weekly Check)

```bash
0 0 * * 1 cd /path/to/project && ./scripts/update-docs.sh check >> docs-check.log
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| CLAUDE.md not found | Ensure file exists in project root |
| Node.js required error | Install Node.js from nodejs.org |
| Sections not detected | Check markdown headers are properly formatted |
| Code files not found | Verify file extensions and ignored directories |
| Changes not applied | Use --force flag or check CLAUDE.md.backup |

## Best Practices

✅ Run checks regularly during code reviews  
✅ Always preview changes before syncing  
✅ Commit documentation updates separately  
✅ Use consistent, clear section names  
✅ Link to specific code files in docs  
✅ Update code examples when implementation changes  
✅ Keep CLAUDE.md in version control  

## Limitations

- Text-based markdown only
- Filenames used for basic matching
- Requires clear header hierarchy
- Complex nested structures need manual review
- Binary formats not supported

## Contributing

Contributions welcome! Ways to improve:

1. Enhance comparison logic in `update-docs.js`
2. Add new commands to `update-docs.sh`
3. Implement custom validation rules
4. Create hooks for pre/post updates
5. Add support for more file types

## License

MIT License - see LICENSE.txt for details

## Support

- **Issues**: Report bugs on GitHub
- **Discussions**: Share ideas and ask questions
- **Docs**: Full documentation in SKILL.md

## Related Skills

- **web-artifacts-builder** - Create interactive docs
- **docx** - Generate Word documents
- **pdf** - Create PDF documentation
- **skill-creator** - Create custom skills

---

**Keep your documentation in perfect sync with your code!** 📚✨

Made for Claude Code developers by Claude developers.
