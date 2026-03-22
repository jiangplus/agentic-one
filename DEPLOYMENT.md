# Portal Deployment Guide

## Current Status
- ✅ **Project Created**: `agentic-portal`
- ✅ **Deployed**: 647 files uploaded successfully
- 📡 **Live URL**: https://agentic-portal.pages.dev

## Custom Domain Setup: https://agentic-web.one

### Option 1: Cloudflare Dashboard (Recommended)
1. Visit: https://dash.cloudflare.com/
2. Select your account
3. Go to **Pages** → **agentic-portal**
4. Select **Settings** → **Custom Domains**
5. Click **Add Custom Domain**
6. Enter: `agentic-web.one`
7. Follow the DNS configuration:
   - If agentic-web.one is registered with Cloudflare: Use CNAME method
   - If registered elsewhere: Update NS records or add CNAME to your DNS provider

### Option 2: CLI (Requires API Token)
```bash
# Set your Cloudflare API token
export CLOUDFLARE_API_TOKEN="your_token_here"

# Get zone ID for agentic-web.one
curl -X GET "https://api.cloudflare.com/client/v4/zones?name=agentic-web.one" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json"

# Add custom domain (requires zone_id)
ZONE_ID="your_zone_id"
curl -X POST "https://api.cloudflare.com/client/v4/accounts/b96d05e83df0afb4ebc0ba4e81849535/pages/projects/agentic-portal/domains" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"agentic-web.one\",\"zone_id\":\"$ZONE_ID\"}"
```

## Build & Deployment Commands

### Development
```bash
npm run dev      # Start dev server with hot-reload (http://localhost:3000)
```

### Production Build & Deploy
```bash
npm run build    # Build site (syncs docs + builds HTML)
wrangler pages deploy ./dist --project-name=agentic-portal --commit-dirty=true
```

### Sync Only
```bash
npm run sync     # Sync documentation files without building
```

## Architecture

```
portal/
├── astro.config.mjs          # Starlight config with i18n
├── package.json              # Scripts and dependencies
├── scripts/sync-docs.js      # Documentation sync script
├── public/assets/            # Copied from source docs
│   ├── a2a/
│   ├── a2ui/
│   ├── ap2/
│   └── ...
├── src/
│   ├── content/docs/
│   │   ├── index.mdx         # Landing page
│   │   ├── standards/        # ERC-8004, ERC-8183
│   │   ├── a2a/              # Agent2Agent docs
│   │   ├── a2ui/             # Agent-to-UI docs
│   │   ├── ap2/              # Agent Payments docs
│   │   ├── ucp/              # Universal Commerce docs
│   │   ├── x402/             # x402 HTTP Payment docs
│   │   └── zh/               # Chinese translations (mirror structure)
│   └── layouts/              # Starlight default layouts
└── dist/                     # Built site (upload to Pages)
```

## Deployment Notes

- **Total Pages**: 290 (EN + ZH)
- **File Limit**: Cloudflare Pages max 25 MiB per file
  - Large media files (>20 MiB) are automatically excluded
  - Current: landscape-architect-demo.mp4 & a2ui-custom-component.mp4 excluded
- **Search**: Full-text search via Pagefind (auto-generated)
- **i18n**: English at `/`, Chinese at `/zh/`

## Verify Deployment

Once domain is configured:
```bash
curl https://agentic-web.one/          # Should load landing page
curl https://agentic-web.one/a2a/      # Should load A2A docs
curl https://agentic-web.one/zh/a2a/   # Should load Chinese A2A docs
```

## Troubleshooting

**Site not loading?**
- Wait 5-10 minutes for DNS propagation
- Check that zone/domain is properly configured in Cloudflare

**Assets not loading?**
- Run `npm run sync && npm run build` to rebuild
- Redeploy with `wrangler pages deploy ./dist --project-name=agentic-portal --commit-dirty=true`

**Search not working?**
- Pagefind index is auto-generated during build
- Verify dist/pagefind/ folder exists after build
