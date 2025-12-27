#!/usr/bin/env node

/**
 * CLAUDE.md Updater
 * Automatically syncs CLAUDE.md with current codebase
 * 
 * Usage:
 *   node update-docs.js [--check] [--preview] [--section "Name"]
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

class ClaudeMdUpdater {
  constructor(claudeMdPath = './CLAUDE.md') {
    this.claudeMdPath = claudeMdPath;
    this.sections = [];
    this.updates = [];
    this.errors = [];
  }

  /**
   * Parse CLAUDE.md and extract all sections
   */
  parseSections() {
    if (!fs.existsSync(this.claudeMdPath)) {
      throw new Error(`CLAUDE.md not found at ${this.claudeMdPath}`);
    }

    const content = fs.readFileSync(this.claudeMdPath, 'utf-8');
    const lines = content.split('\n');
    
    let currentSection = null;
    let currentContent = [];
    let lineNumber = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const headerMatch = line.match(/^(#{1,4})\s+(.+)$/);

      if (headerMatch) {
        // Save previous section
        if (currentSection) {
          this.sections.push({
            ...currentSection,
            content: currentContent.join('\n'),
            endLine: i - 1
          });
        }

        // Start new section
        const level = headerMatch[1].length;
        currentSection = {
          title: headerMatch[2],
          level,
          startLine: i,
          headerLine: line
        };
        currentContent = [];
      } else if (currentSection) {
        currentContent.push(line);
      }
    }

    // Save last section
    if (currentSection) {
      this.sections.push({
        ...currentSection,
        content: currentContent.join('\n'),
        endLine: lines.length - 1
      });
    }

    return this.sections;
  }

  /**
   * Scan codebase for relevant files
   */
  scanCodebase(extensions = ['.js', '.ts', '.jsx', '.tsx', '.py', '.json']) {
    const codeFiles = {};
    const ignoreDirs = ['node_modules', '.git', 'dist', 'build', '.next'];

    const walkDir = (dir) => {
      try {
        const items = fs.readdirSync(dir);
        
        for (const item of items) {
          if (ignoreDirs.includes(item)) continue;
          
          const fullPath = path.join(dir, item);
          const stat = fs.statSync(fullPath);

          if (stat.isDirectory()) {
            walkDir(fullPath);
          } else if (extensions.some(ext => item.endsWith(ext))) {
            const relPath = path.relative(process.cwd(), fullPath);
            codeFiles[relPath] = fs.readFileSync(fullPath, 'utf-8');
          }
        }
      } catch (err) {
        console.error(`Error scanning ${dir}:`, err.message);
      }
    };

    walkDir(process.cwd());
    return codeFiles;
  }

  /**
   * Extract relevant code snippet from codebase for a section
   */
  findRelevantCode(sectionTitle, codeFiles) {
    // Convert section title to search terms
    const searchTerms = sectionTitle
      .toLowerCase()
      .split(/[\s\-_]+/)
      .filter(t => t.length > 2);

    const matches = [];

    for (const [filePath, content] of Object.entries(codeFiles)) {
      // Check if file matches section
      const fileMatches = searchTerms.filter(term => 
        filePath.toLowerCase().includes(term)
      ).length;

      if (fileMatches > 0) {
        matches.push({
          file: filePath,
          content: content.substring(0, 500), // First 500 chars
          score: fileMatches
        });
      }
    }

    return matches.sort((a, b) => b.score - a.score)[0] || null;
  }

  /**
   * Compare documentation with actual code
   */
  compareSection(section, codeFiles) {
    const relevantCode = this.findRelevantCode(section.title, codeFiles);
    
    if (!relevantCode) {
      return {
        section: section.title,
        status: 'no-code-found',
        message: 'No matching code files found'
      };
    }

    // Check if code appears in the section content
    const codeInDoc = section.content.includes(relevantCode.file) || 
                      section.content.includes(relevantCode.content.substring(0, 50));

    return {
      section: section.title,
      status: codeInDoc ? 'synced' : 'outdated',
      file: relevantCode.file,
      relevance: relevantCode.score
    };
  }

  /**
   * Check all sections for updates needed
   */
  checkUpdates(previewOnly = false) {
    console.log('\n📋 Parsing CLAUDE.md...');
    this.parseSections();
    console.log(`✓ Found ${this.sections.length} sections\n`);

    console.log('🔍 Scanning codebase...');
    const codeFiles = this.scanCodebase();
    console.log(`✓ Found ${Object.keys(codeFiles).length} code files\n`);

    console.log('⚖️  Comparing sections with codebase...\n');

    const results = [];
    for (const section of this.sections) {
      const comparison = this.compareSection(section, codeFiles);
      results.push(comparison);

      const icon = comparison.status === 'synced' ? '✓' : '!';
      const status = comparison.status === 'synced' ? 'Synced' : 'Needs Update';
      
      console.log(`${icon} ${section.title.padEnd(30)} → ${status}`);
      if (comparison.file) {
        console.log(`  📄 Referenced: ${comparison.file}`);
      }
    }

    console.log('\n📊 Summary:');
    const synced = results.filter(r => r.status === 'synced').length;
    const outdated = results.filter(r => r.status === 'outdated').length;
    const notFound = results.filter(r => r.status === 'no-code-found').length;

    console.log(`✓ Synced: ${synced}`);
    console.log(`! Outdated: ${outdated}`);
    console.log(`- Not found: ${notFound}`);

    return results;
  }

  /**
   * Generate update suggestions
   */
  generateUpdates(results) {
    console.log('\n💡 Update Suggestions:\n');
    
    for (const result of results) {
      if (result.status === 'outdated') {
        console.log(`📝 Section: "${result.section}"`);
        console.log(`   File: ${result.file}`);
        console.log(`   Action: Review and update with current code\n`);
      }
    }
  }

  /**
   * Update CLAUDE.md with new content
   */
  updateSections(updates) {
    let content = fs.readFileSync(this.claudeMdPath, 'utf-8');
    
    // Apply updates in reverse order to maintain line numbers
    for (const update of updates.reverse()) {
      const lines = content.split('\n');
      const { startLine, endLine, newContent } = update;
      
      lines.splice(startLine, endLine - startLine + 1, newContent);
      content = lines.join('\n');
    }

    fs.writeFileSync(this.claudeMdPath, content, 'utf-8');
    console.log('✓ CLAUDE.md updated successfully');
  }

  /**
   * Main execution
   */
  run(options = {}) {
    const { check = false, preview = false, section = null } = options;

    try {
      const results = this.checkUpdates(preview);

      if (section) {
        const filtered = results.filter(r => 
          r.section.toLowerCase().includes(section.toLowerCase())
        );
        
        if (filtered.length === 0) {
          console.log(`\n❌ No sections found matching "${section}"`);
          return;
        }
        
        this.generateUpdates(filtered);
      } else {
        this.generateUpdates(results);
      }

      if (!check && !preview) {
        console.log('\n✅ To apply updates, run with --check flag to review first');
      }
    } catch (error) {
      console.error('\n❌ Error:', error.message);
      process.exit(1);
    }
  }
}

// CLI Interface
const args = process.argv.slice(2);
const options = {
  check: args.includes('--check'),
  preview: args.includes('--preview'),
  section: args.find(arg => arg.startsWith('--section'))
    ?.split('=')[1] || null
};

const updater = new ClaudeMdUpdater('./CLAUDE.md');
updater.run(options);
