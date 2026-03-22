# Open Protocols Documentation Portal

[![Built with Starlight](https://astro.badg.es/v2/built-with-starlight/tiny.svg)](https://starlight.astro.build)
[![Deployed on Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-orange?logo=cloudflare)](https://agentic-portal.pages.dev)

A production-ready bilingual (English + Simplified Chinese) documentation portal for 6 open protocols using **Astro 6** and **Starlight 0.38**.

**Live:** https://agentic-portal.pages.dev
**Custom Domain:** https://agentic-web.one (ready to configure)

## 🎯 Overview

This portal aggregates comprehensive documentation for 6 open protocols and standards:

- **Standards**: ERC-8004 (Trustless Agents), ERC-8183 (Agentic Commerce)
- **A2A**: Agent2Agent Protocol — inter-agent communication
- **A2UI**: Agent-to-UI Protocol — agent-UI interaction patterns
- **AP2**: Agent Payments Protocol — secure payment infrastructure
- **UCP**: Universal Commerce Protocol — commerce capabilities
- **x402**: HTTP Payment Protocol — micropayment integration

**Features:**
- 290 pages across 2 languages (EN + ZH)
- Built-in full-text search (Pagefind)
- Automatic dark/light theme switching
- Mobile-responsive design
- SEO optimized
- Cloudflare Pages deployment ready

## ⚡ Quick Start

### Prerequisites
- Node.js 18+ with npm

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:3000` to see the portal in action.

## 📦 Available Commands

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start dev server with auto-sync (localhost:3000) |
| `npm run sync` | Sync documentation files from source repos |
| `npm run build` | Production build (runs sync first) |
| `npm run preview` | Preview production build locally |
| `npm run deploy` | Deploy to Cloudflare Pages |

## 🏗️ Project Structure

```
portal/
├── src/
│   ├── content/
│   │   └── docs/
│   │       ├── index.mdx               # Landing page
│   │       ├── standards/              # ERC-8004, ERC-8183
│   │       ├── a2a/                    # A2A protocol docs
│   │       ├── a2ui/                   # A2UI protocol docs
│   │       ├── ap2/                    # AP2 protocol docs
│   │       ├── ucp/                    # UCP protocol docs
│   │       ├── x402/                   # x402 protocol docs
│   │       └── zh/                     # Chinese translations
│   │           ├── standards/
│   │           ├── a2a/
│   │           └── ... (mirror structure)
│   └── assets/                         # Static assets
│
├── public/
│   └── assets/                         # Synced documentation assets
│       ├── a2a/
│       ├── a2ui/
│       ├── ap2/
│       └── ...
│
├── scripts/
│   └── sync-docs.js                   # Documentation sync automation
│
├── astro.config.mjs                   # Astro + Starlight config
├── package.json
└── DEPLOYMENT.md                      # Deployment guide
```

## 📚 Documentation Sync

The portal uses an automated sync script to aggregate documentation from source repositories:

### How It Works

1. **Source Repositories** (from parent directory):
   - `ERC-8004.md` / `ERC-8004-zh.md`
   - `a2a-docs/` (100+ files)
   - `a2ui-docs/` (90+ files)
   - `ap2-docs/` (50+ files)
   - `ucp-docs/` (70+ files)
   - `x402-docs/` + `x402-docs-zh/` (18 files)

2. **Processing Pipeline**:
   - Bilingual file pairing (`foo.md` + `foo.zh.md`)
   - Automatic title extraction (H1 → frontmatter)
   - Asset path rewriting (`assets/` → `/assets/<section>/`)
   - Directory numeric prefix stripping (`1-intro` → `intro`)
   - YAML frontmatter auto-generation with safe quoting

3. **Output Structure**:
   ```
   src/content/docs/
   ├── standards/
   │   ├── ERC-8004.md
   │   └── ERC-8183.md
   ├── a2a/
   │   ├── getting-started/
   │   ├── concepts/
   │   └── reference/
   └── zh/
       ├── standards/
       ├── a2a/
       └── ... (mirrored)
   ```

### Running Sync

```bash
# Sync all documentation
npm run sync

# Sync happens automatically on:
npm run dev    # before starting dev server
npm run build  # before building for production
```

## 🌐 Bilingual Support

The portal uses **Starlight’s built-in i18n**:

- **English**: `/` (root locale)
- **Chinese**: `/zh/` (zh-CN locale)
- **Language Selector**: Top-right corner, auto-updated in nav

### Adding Translations

1. Create sibling files: `foo.md` + `foo.zh.md`
2. Run `npm run sync` to place files in correct locale directories
3. Starlight automatically handles routing and language switching

## 🚀 Deployment

### Cloudflare Pages

The portal is deployed to Cloudflare Pages with automatic file size optimization (skips >20 MiB media).

#### First Deploy

```bash
# Create project (one-time)
wrangler pages project create agentic-portal --production-branch=main

# Deploy
npm run deploy
```

#### Subsequent Deploys

```bash
npm run build
npm run deploy

# OR use the shorthand
npm run deploy
```

#### Custom Domain Setup

1. Dashboard: https://dash.cloudflare.com
2. Pages → agentic-portal → Settings → Custom Domains
3. Add custom domain: `agentic-web.one`
4. Confirm DNS records

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed setup guide.

## 🎨 Customization

### Portal Logo & Title

Edit `astro.config.mjs`:
```javascript
starlight({
  title: ‘Open Protocols Portal’,
  description: ‘Your custom description’,
  // Add logo when ready:
  // logo: { light: ‘/logo-light.svg’, dark: ‘/logo-dark.svg’ }
})
```

### Sidebar Navigation

Update `astro.config.mjs` sidebar config for section grouping, translations, and ordering.

### Styling

Starlight uses CSS custom properties. Override in `src/styles/custom.css`:
```css
:root {
  --sl-color-accent-light: #YOUR_COLOR;
  --sl-color-accent-dark: #YOUR_COLOR;
}
```

## 📖 Source Repository Structure

### Bilingual Files
```
source-dir/
├── foo.md          # English version
└── foo.zh.md       # Chinese version
```

### Numbered Directories (auto-stripped)
```
a2a-docs/
├── 1-getting-started/
│   └── what-is-a2a.md        → getting-started/what-is-a2a.md
├── 2-concepts/
│   └── key-concepts.md       → concepts/key-concepts.md
└── 3-reference/
    └── specification.md      → reference/specification.md
```

## 🔍 Search & Indexing

**Pagefind** automatically indexes all pages during build:
- Full-text search available on every page
- No external API calls
- Works offline after first load

Search is generated during `npm run build` → `pagefind/` directory.

## 🐛 Troubleshooting

### Dev Server Issues

**Port already in use:**
```bash
npm run dev -- --port 3001  # Use different port
```

**Sync fails:**
```bash
# Check source paths are correct (parent directory)
ls ../ERC-8004.md ../a2a-docs ../a2ui-docs
```

### Build Failures

**YAML frontmatter errors:**
- Titles with colons are auto-quoted: `title: "ERC-8004: Example"`
- Run `npm run sync` to regenerate with fixes

**Missing assets:**
- Assets are only synced for files that were successfully processed
- Check `public/assets/<section>/` exists after sync

**File size limits:**
- Cloudflare Pages: 25 MiB max per file
- Sync script skips files >20 MiB
- Videos are automatically excluded

### Deployment Issues

**Cannot connect to custom domain:**
- Wait 5-10 minutes for DNS propagation
- Verify zone/domain in Cloudflare dashboard
- Check CNAME record is correctly configured

## 🤝 Contributing

### Updating Documentation

1. Edit source files (parent directories: `ERC-8004.md`, `a2a-docs/`, etc.)
2. Run `npm run sync` to update portal content
3. Test locally: `npm run dev`
4. Build & deploy: `npm run deploy`

### Local Development Workflow

```bash
# 1. Make changes to source docs or portal config
# 2. Auto-syncs on next command
npm run dev

# 3. Verify changes at localhost:3000

# 4. Build & deploy
npm run build
npm run deploy
```

## 📊 Portal Statistics

- **Pages**: 290
- **Languages**: 2 (English + Chinese)
- **Protocols**: 6
- **Documentation Files**: 300+
- **Build Size**: ~20 MiB (Cloudflare Pages optimized)
- **Search Index**: Auto-generated by Pagefind

## 📝 License

Documentation content is sourced from respective protocol repositories. Portal infrastructure is MIT licensed.

## 🔗 Resources

- [Astro Documentation](https://docs.astro.build)
- [Starlight Documentation](https://starlight.astro.build)
- [Cloudflare Pages](https://pages.cloudflare.com)
- [Pagefind Search](https://pagefind.app)

---

**Built with ❤️ using Astro + Starlight**
