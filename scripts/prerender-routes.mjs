import fs from 'node:fs'
import path from 'node:path'

const distDir = path.resolve('dist')
const baseHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')

const routes = [
  { slug: 'quiet', name: 'Quiet', desc: 'A local-first writing and knowledge space for Markdown files on your disk.' },
  { slug: 'sumi', name: 'Sumi', desc: 'A self-hosted collaboration space where humans and persistent AI agents work side by side.' },
  { slug: 'warren', name: 'Warren', desc: 'A headless-first workbench that keeps terminals, agent sessions, and embedded code editing alive on one durable Host.' },
  { slug: 'beck', name: 'Beck', desc: 'A local-first, plain-text, zero-noise keyboard command palette for macOS.' },
  { slug: 'kip', name: 'Kip', desc: 'A quiet desktop coding assistant with explicit file-approval boundaries.' },
  { slug: 'gaze', name: 'Gaze', desc: 'An instant screenshot, scrolling capture, and in-place annotation tool.' },
  { slug: 'zoet', name: 'Zoet', desc: 'A minimal desktop video player with real-time GPU upscaling and sandboxed plugins.' },
  { slug: 'lull', name: 'Lull', desc: 'A quiet macOS eye-care companion that dims and warms your screen on a rhythm.' },
  { slug: 'eave', name: 'Eave', desc: 'A native macOS menu bar manager with textless Notch signals.' },
  { slug: 'hark', name: 'Hark', desc: 'A local-first API workbench shared by humans and AI agents.' },
  { slug: 'waystone', name: 'Waystone', desc: 'Self-hosted, low-latency remote game streaming for light PC games.' },
  { slug: 'gauge', name: 'Gauge', desc: 'A macOS menu-bar dashboard for Gemini and Google Cloud quota and spend.' },
  { slug: 'vireo', name: 'Vireo', desc: 'A self-hosted personal AI agent with isolated matter threads, persistent memory, and confirmation before outward actions.' },
  { slug: 'cupola', name: 'Cupola', desc: 'A self-hosted Linux fleet monitor and PWA dashboard for hosts, systemd services, containers, and AI agents.' },
  { slug: 'rssy', name: 'RSSy', desc: 'A self-hosted dual-stream RSS reader pairing a Following editorial feed with a Buzzing discovery stream, OPML migration, and Google Reader API sync.' },
  { slug: 'nexo', name: 'Nexo', desc: 'A single-binary HTTPS reverse proxy with automatic TLS certificates, live traffic board, Docker label discovery, and per-route OAuth.' },
  { slug: 'weft', name: 'Weft', desc: 'A self-hosted multi-host proxy node and subscription weaver with revocable bundles for Clash, mihomo, and Shadowrocket.' },
  { slug: 'pasty', name: 'Pasty', desc: 'A minimal self-hosted pastebin and image host in a single binary with raw-only links.' },
]

for (const r of routes) {
  const html = baseHtml
    .replace(
      /<title>.*?<\/title>/,
      `<title>${r.name} — Songjian Li</title>`,
    )
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${r.desc}" />`,
    )
    .replace(
      /<meta\s+property="og:title"[\s\S]*?\/>/,
      `<meta property="og:title" content="${r.name} — Songjian Li" />`,
    )
    .replace(
      /<meta\s+property="og:description"[\s\S]*?\/>/,
      `<meta property="og:description" content="${r.desc}" />`,
    )
  for (const dir of [path.join(distDir, r.slug), path.join(distDir, 'apps', r.slug)]) {
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'index.html'), html, 'utf8')
  }
}

// Cloudflare Pages headers for immutable media & clean caching
fs.writeFileSync(
  path.join(distDir, '_headers'),
  `/assets/*\n  Cache-Control: public, max-age=31536000, immutable\n\n/media/*\n  Cache-Control: public, max-age=604800\n`,
  'utf8',
)

// Fallback for unknown routes
fs.writeFileSync(path.join(distDir, '404.html'), baseHtml, 'utf8')

console.log(`Prerendered ${routes.length} app routes + _headers + 404.html`)
