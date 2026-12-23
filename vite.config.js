import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Content Security Policy for the built app: only this site's own scripts, styles and images may load,
// so even if malicious text got into the page it could not run code or send data anywhere.
// (Added at build time only: the dev server needs inline scripts for hot reload.
// frame-ancestors can't be set in a <meta> tag; public/_headers sets it on Netlify.)
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ')

const cspMeta = {
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
}

// https://vite.dev/config/
// BASE_PATH: the folder the site is served from. "/" locally and on Netlify;
// "/center-of-balance-calculator/" on GitHub Pages (set by .github/workflows/deploy.yml).
export default defineConfig({
  base: process.env.BASE_PATH || '/',
  plugins: [react(), cspMeta],
  build: { assetsInlineLimit: 0 }, // keep assets as files, so the strict CSP never needs inline data
})
