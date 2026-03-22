import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.join(__dirname, '..');
const docsDir = path.join(rootDir, 'src', 'content', 'docs');
const publicDir = path.join(rootDir, 'public');

// Source documentation directories (relative to root)
const sources = [
  { name: 'erc-8004', from: ['ERC-8004.md', 'ERC-8004-zh.md'], dest: 'standards' },
  { name: 'erc-8183', from: ['ERC-8183.md', 'ERC-8183-zh.md'], dest: 'standards' },
  { name: 'a2a', from: 'a2a-docs', dest: 'a2a', stripPrefix: true, assetPath: 'a2a' },
  { name: 'a2ui', from: 'a2ui-docs', dest: 'a2ui', stripPrefix: true, assetPath: 'a2ui', schemas: true },
  { name: 'ap2', from: 'ap2-docs', dest: 'ap2', stripPrefix: true, assetPath: 'ap2' },
  { name: 'ucp', from: 'ucp-docs', dest: 'ucp', assetPath: 'ucp' },
  { name: 'x402', from: 'x402-docs', dest: 'x402', assetPath: 'x402' },
  { name: 'x402-zh', from: 'x402-docs-zh', dest: 'x402', isZhOnly: true, assetPath: 'x402' },
];

function stripNumericPrefix(dirname) {
  return dirname.replace(/^\d+-/, '');
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function extractTitleFromContent(content, filepath) {
  // Try to extract from markdown H1
  const match = content.match(/^#\s+(.+?)$/m);
  if (match) return match[1].trim();

  // Try to extract from HTML h1
  const htmlMatch = content.match(/<h1[^>]*>([^<]+)<\/h1>/);
  if (htmlMatch) return htmlMatch[1].trim();

  // Fall back to filename
  const filename = path.basename(filepath, path.extname(filepath));
  return filename.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function processMarkdownContent(content, section) {
  let result = content;

  // Rewrite asset paths
  // Handle markdown images: ![...](assets/...) or ![...](./assets/...) with optional {attributes}
  result = result.replace(/!\[([^\]]*)\]\((?:\.\.?\/)*assets\/([^)]*)\)(\{[^}]*\})?/g,
    (match, alt, assetPath, attrs) => {
      const attrStr = attrs ? attrs : '';
      return `![${alt}](/assets/${section}/${assetPath})${attrStr}`;
    }
  );

  // Handle markdown links: [text](assets/...)
  result = result.replace(/\[([^\]]*)\]\((?:\.\.?\/)*assets\//g, `[$1](/assets/${section}/`);

  // Handle HTML img/src patterns: src="assets/..." or src="./assets/..." or src="../assets/..."
  result = result.replace(/src=["\'](?:\.\.?\/)*assets\//g, `src="/assets/${section}/`);

  // Handle MkDocs admonitions - convert to Starlight Aside
  result = result.replace(/^!!!\s+(note|warning|tip|abstract|info|success|danger|error)\s+"([^"]*)"\n/gm,
    (match, type, title) => {
      const astroType = type === 'abstract' ? 'note' : type;
      return `> **${title || type.charAt(0).toUpperCase() + type.slice(1)}**\n> `;
    }
  );

  return result;
}

function generateFrontmatter(filepath, content) {
  // Check if frontmatter exists
  if (content.startsWith('---')) {
    const endIndex = content.indexOf('---', 3);
    if (endIndex > 0) {
      const existing = content.substring(0, endIndex + 3);
      // Check if title exists
      if (!existing.includes('title:')) {
        const title = extractTitleFromContent(content, filepath);
        if (title) {
          return existing.replace('---\n', `---\ntitle: ${title}\n`);
        }
      }
      return existing;
    }
  }

  // Create new frontmatter
  const title = extractTitleFromContent(content, filepath);
  if (title) {
    return `---\ntitle: ${title}\n---\n`;
  }
  return '---\n---\n';
}

function processFile(srcPath, destPath, section) {
  let content = fs.readFileSync(srcPath, 'utf-8');

  // Add/ensure frontmatter with title
  const frontmatterEnd = content.indexOf('---', 3);
  let frontmatter = '';
  let body = content;

  if (content.startsWith('---') && frontmatterEnd > 0) {
    frontmatter = content.substring(0, frontmatterEnd + 3);
    body = content.substring(frontmatterEnd + 3);
  } else {
    frontmatter = '---\n---\n';
  }

  if (!frontmatter.includes('title:')) {
    const title = extractTitleFromContent(content, srcPath);
    if (title) {
      // Quote title if it contains special characters
      const quotedTitle = title.includes(':') || title.includes('{') ? `"${title}"` : title;
      frontmatter = frontmatter.replace('---\n', `---\ntitle: ${quotedTitle}\n`);
    }
  }

  // For .mdx files, ensure proper imports for Starlight components
  // Starlight's Aside component is available globally
  if (srcPath.endsWith('.mdx')) {
    // No need to inject imports - Starlight components are available globally
  }

  // Process markdown content (asset paths, admonitions)
  body = processMarkdownContent(body, section);

  const result = frontmatter + body;
  ensureDir(path.dirname(destPath));
  fs.writeFileSync(destPath, result, 'utf-8');
}

function copyAssets(srcDir, section) {
  const assetSrc = path.join(srcDir, 'assets');
  if (!fs.existsSync(assetSrc)) return;

  const assetDest = path.join(publicDir, 'assets', section);
  if (fs.existsSync(assetDest)) {
    fs.rmSync(assetDest, { recursive: true });
  }

  function copyDir(src, dest) {
    ensureDir(dest);
    for (const file of fs.readdirSync(src)) {
      const srcFile = path.join(src, file);
      const destFile = path.join(dest, file);
      const stat = fs.statSync(srcFile);

      if (stat.isDirectory()) {
        copyDir(srcFile, destFile);
      } else {
        // Skip large media files (> 20 MiB) to avoid exceeding Cloudflare Pages limits
        const fileSizeMiB = stat.size / (1024 * 1024);
        if (fileSizeMiB > 20) {
          console.warn(`⚠️  Skipping large file (${fileSizeMiB.toFixed(1)} MiB): ${path.relative(assetSrc, srcFile)}`);
          return;
        }
        fs.copyFileSync(srcFile, destFile);
      }
    }
  }

  copyDir(assetSrc, assetDest);
}

function copySchemas(srcDir) {
  const schemaDir = path.join(srcDir, 'schemas');
  if (!fs.existsSync(schemaDir)) return;

  const schemaDest = path.join(publicDir, 'schemas', 'a2ui');
  if (fs.existsSync(schemaDest)) {
    fs.rmSync(schemaDest, { recursive: true });
  }

  function copyDir(src, dest) {
    ensureDir(dest);
    for (const file of fs.readdirSync(src)) {
      const srcFile = path.join(src, file);
      const destFile = path.join(dest, file);
      if (fs.statSync(srcFile).isDirectory()) {
        copyDir(srcFile, destFile);
      } else {
        fs.copyFileSync(srcFile, destFile);
      }
    }
  }

  copyDir(schemaDir, schemaDest);
}

function syncErcFiles(srcFiles, section) {
  const srcDir = path.resolve(rootDir, '..');

  srcFiles.forEach(file => {
    const fullPath = path.join(srcDir, file);
    if (!fs.existsSync(fullPath)) {
      console.warn(`⚠️  Not found: ${fullPath}`);
      return;
    }

    const isZh = file.includes('-zh');
    const destDir = isZh ? path.join(docsDir, 'zh', section) : path.join(docsDir, section);
    const filename = isZh ? file.replace('-zh.md', '.md') : file;
    const destPath = path.join(destDir, filename);

    processFile(fullPath, destPath, section);
    console.log(`✓ ${file} -> ${path.relative(rootDir, destPath)}`);
  });
}

function syncDirectory(srcDir, destDirName, config) {
  const srcPath = path.join(path.dirname(rootDir), srcDir);
  if (!fs.existsSync(srcPath)) {
    console.warn(`⚠️  Directory not found: ${srcPath}`);
    return;
  }

  const stripPrefix = config.stripPrefix || false;
  const isZhOnly = config.isZhOnly || false;

  function walkDir(dir, relPath = '') {
    for (const file of fs.readdirSync(dir)) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        let dirName = stripPrefix ? stripNumericPrefix(file) : file;
        walkDir(fullPath, path.join(relPath, dirName));
      } else if (file.endsWith('.md') || file.endsWith('.mdx')) {
        // Skip proto files and specific x402 files
        if (file.endsWith('.proto') || file === 'docs.json' || file === 'AGENTS.md') {
          return;
        }

        // Handle bilingual files
        if (file.endsWith('.zh.md')) {
          const baseFile = file.replace('.zh.md', '.md');
          const destPath = path.join(docsDir, 'zh', destDirName, relPath, baseFile);
          processFile(fullPath, destPath, config.assetPath);
          console.log(`✓ ${path.relative(srcPath, fullPath)} -> zh/${destDirName}/${relPath}/${baseFile}`);
        } else if (!file.includes('.zh.')) {
          // Skip English file if this is zh-only source
          if (isZhOnly) return;

          const destPath = path.join(docsDir, destDirName, relPath, file);
          processFile(fullPath, destPath, config.assetPath);
          console.log(`✓ ${path.relative(srcPath, fullPath)} -> ${destDirName}/${relPath}/${file}`);
        }
      }
    }
  }

  walkDir(srcPath);

  // Copy assets and schemas
  if (config.assetPath) {
    copyAssets(srcPath, config.assetPath);
  }
  if (config.schemas) {
    copySchemas(srcPath);
  }
}

// Main sync process
console.log('🔄 Syncing documentation...\n');

// Clear existing docs (but not index.mdx)
const enDocsDir = path.join(docsDir);
const zhDocsDir = path.join(docsDir, 'zh');

// Ensure directories exist
ensureDir(enDocsDir);
ensureDir(zhDocsDir);

// Sync all sources
sources.forEach(source => {
  if (Array.isArray(source.from)) {
    console.log(`📄 Syncing ${source.name}...`);
    syncErcFiles(source.from, source.dest);
  } else {
    console.log(`📁 Syncing ${source.name}...`);
    syncDirectory(source.from, source.dest, source);
  }
});

console.log('\n✨ Documentation sync complete!');
