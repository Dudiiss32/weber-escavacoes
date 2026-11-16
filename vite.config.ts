import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Gera robots.txt e sitemap.xml no build e injeta a URL do site no index.html,
 * tudo a partir de VITE_SITE_URL (assim o domínio fica em um lugar só).
 */
function seo(siteUrl: string): Plugin {
  return {
    name: 'weber-seo',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_URL__', siteUrl)
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source:
          `<?xml version="1.0" encoding="UTF-8"?>\n` +
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
          `  <url><loc>${siteUrl}/</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod><priority>1.0</priority></url>\n` +
          `</urlset>\n`,
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // PROVISÓRIO: trocar por VITE_SITE_URL com o domínio definitivo.
  const siteUrl = (env.VITE_SITE_URL || 'https://weber-escavacoes.vercel.app').replace(/\/$/, '')
  return {
    plugins: [react(), seo(siteUrl)],
  }
})
