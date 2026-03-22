# Open Protocols Documentation Portal

[![Built with Starlight](https://astro.badg.es/v2/built-with-starlight/tiny.svg)](https://starlight.astro.build)
[![Deployed on Cloudflare Pages](https://img.shields.io/badge/Cloudflare%20Pages-orange?logo=cloudflare)](https://agentic-portal.pages.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

A bilingual (English 🇬🇧 + Chinese 🇨🇳) documentation portal for 6 open protocols, built with **Astro 6** and **Starlight**.

**Live Portal:** https://agentic-portal.pages.dev
**Custom Domain:** https://agentic-web.one *(ready to configure)*

## 🎯 What This Is

A centralized knowledge hub for open protocol specifications and documentation:

| Protocol | Purpose |
|----------|---------|
| **ERC-8004** | Trustless Agents — discovering & interacting with AI agents |
| **ERC-8183** | Agentic Commerce — commerce enabled by autonomous agents |
| **A2A** | Agent2Agent — inter-agent communication & coordination |
| **A2UI** | Agent-to-UI — agent interfaces for user applications |
| **AP2** | Agent Payments — secure payment infrastructure for agents |
| **UCP** | Universal Commerce — unified commerce platform capabilities |
| **x402** | HTTP Payments — micropayment & payment integration |

## ✨ Key Features

- 📄 **290 pages** across all 6 protocols + standards
- 🌍 **Fully bilingual** — English & Simplified Chinese with language switcher
- 🔍 **Full-text search** — Pagefind integration on every page
- 📱 **Responsive design** — Desktop, tablet, mobile optimized
- 🌓 **Dark/Light modes** — Built-in theme switching
- ⚡ **Fast** — Static HTML generated at build time
- 🚀 **Deployed** — Live on Cloudflare Pages
- 🔄 **Auto-synced** — Documentation pulled from source repositories

## 🚀 Get Started in 2 Minutes

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# Portal opens at http://localhost:3000
```

## 📖 Documentation

- **[Full Setup Guide](./DEPLOYMENT.md)** — Deployment, custom domains, troubleshooting
- **[Developer Guide](#development)** — Building, syncing docs, customization

## 🛠️ Commands

```bash
npm run dev      # Start local dev server with hot-reload
npm run sync     # Sync docs from source repositories
npm run build    # Production build
npm run preview  # Preview production build locally
npm run deploy   # Deploy to Cloudflare Pages
```

## 📚 Development

### Project Structure
```
portal/
├── src/content/docs/        # Documentation (synced)
│   ├── standards/           # ERC-8004, ERC-8183
│   ├── a2a/ a2ui/ ap2/     # Protocol documentation
│   ├── ucp/ x402/          # More protocols
│   └── zh/                  # Chinese translations
├── scripts/sync-docs.js     # Auto-sync from source repos
├── astro.config.mjs         # Framework config
└── public/assets/           # Images & media (synced)
```

### How Documentation Sync Works

The portal automatically syncs documentation from 6 source repositories:

```
Source Repos                Portal
├─ ERC-8004.md      ──────→ standards/ERC-8004.md
├─ a2a-docs/        ──────→ a2a/getting-started/, a2a/concepts/, ...
├─ a2ui-docs/       ──────→ a2ui/...
├─ ap2-docs/        ──────→ ap2/...
├─ ucp-docs/        ──────→ ucp/...
└─ x402-docs/       ──────→ x402/...

Chinese versions:
├─ ERC-8004-zh.md   ──────→ zh/standards/ERC-8004.md
├─ a2a-docs/*zh.md  ──────→ zh/a2a/...
└─ ...
```

**Features:**
- ✅ Auto-paired bilingual files (`foo.md` + `foo.zh.md`)
- ✅ Smart title extraction (H1 headings → page titles)
- ✅ Asset path rewriting (`assets/` → `/assets/section/`)
- ✅ Directory prefix stripping (`1-intro` → `intro`)
- ✅ Safe YAML frontmatter generation

Run sync with:
```bash
npm run sync  # Manual sync
npm run dev   # Auto-syncs before dev server
npm run build # Auto-syncs before production build
```

### Bilingual Support

- **English:** `/` (root)
- **Chinese:** `/zh/` (language switcher in top-right)
- **Adding translations:** Create `foo.zh.md` alongside `foo.md`

### Making Changes

1. **Update source docs** (parent directory):
   ```bash
   # Edit ERC-8004.md, a2a-docs/*, etc.
   ```

2. **Sync to portal**:
   ```bash
   npm run sync
   ```

3. **Test locally**:
   ```bash
   npm run dev
   # Visit http://localhost:3000
   ```

4. **Deploy**:
   ```bash
   npm run build
   npm run deploy
   ```

## 🚢 Deployment

Portal is deployed on **Cloudflare Pages**:

- **Current:** https://agentic-portal.pages.dev
- **Custom domain:** https://agentic-web.one *(configure in Cloudflare dashboard)*

### Deploy Steps

```bash
# Build & deploy in one command
npm run deploy

# Or manually:
npm run build
wrangler pages deploy ./dist --project-name=agentic-portal --commit-dirty=true
```

For detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## 📊 Stats

| Metric | Value |
|--------|-------|
| Pages | 290 |
| Languages | 2 (EN + ZH) |
| Protocols | 6 |
| File size | ~20 MiB |
| Build time | ~6 seconds |
| Search | Full-text via Pagefind |

## 🤝 Contributing

**To update documentation:**

1. Edit source files in parent directory (`ERC-8004.md`, `a2a-docs/`, etc.)
2. Run `npm run sync` to sync changes to portal
3. Preview with `npm run dev`
4. Deploy with `npm run deploy`

**To customize the portal:**

Edit `astro.config.mjs` for:
- Site title & description
- Sidebar organization
- Theme colors
- Logo & branding

## 🔗 Learn More

- [Astro Docs](https://docs.astro.build)
- [Starlight Docs](https://starlight.astro.build)
- [Cloudflare Pages](https://pages.cloudflare.com)

## 📝 License

Documentation from protocol repositories is under their respective licenses.
Portal code is MIT licensed.

---

**Built with Astro 6 + Starlight 0.38** ⚡
