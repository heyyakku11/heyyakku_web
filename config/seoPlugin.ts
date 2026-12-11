import { readFileSync } from 'node:fs';
import type { Plugin } from 'vite';
import { loadEnv } from 'vite';
import { resolveEnvironment } from './appConfig.ts';
import {
  APP_SHELL_FILE,
  headTags,
  isIndexable,
  normalizeSiteUrl,
  PUBLIC_PAGES,
  robotsTxt,
  sitemapXml,
  type SeoPage,
} from './seo.ts';

const START = '<!--seo:start-->';
const END = '<!--seo:end-->';
const block = (page: SeoPage | null, siteUrl: string | null) => `${START}\n    ${headTags(page, siteUrl)}\n    ${END}`;

/**
 * Writes the SEO tags into the HTML at build time (replacing `<!--seo-->` in index.html), one file
 * per public page plus app.html for every other route, and emits robots.txt. sitemap.xml and
 * production URLs exist only in an indexable production build (see isIndexable).
 */
export function seoPlugin(): Plugin {
  /** The production origin when indexing is on, otherwise null. */
  let siteUrl: string | null = null;

  return {
    name: 'seo',

    config(_, { command, mode }) {
      const env = loadEnv(mode, process.cwd(), 'VITE_');
      const envValue = env.VITE_ENVIRONMENT ?? process.env.VITE_ENVIRONMENT;
      const gitBranch = process.env.VERCEL_GIT_COMMIT_REF;
      const indexable =
        // The dev server is never indexable, whatever the environment says.
        command === 'build' &&
        isIndexable({
          environment: resolveEnvironment(envValue, mode, gitBranch),
          envValue,
          gitBranch,
          vercelEnv: process.env.VERCEL_ENV,
        });
      const settings = JSON.parse(readFileSync(new URL('./appsettings.json', import.meta.url), 'utf8'));
      siteUrl = indexable ? normalizeSiteUrl(settings.seo?.siteUrl) : null;
      console.log(`[seo] indexing ${siteUrl ? `ON for ${siteUrl}` : 'OFF (noindex)'}`);
    },

    transformIndexHtml(html) {
      return html.replace('<!--seo-->', block(PUBLIC_PAGES[0], siteUrl));
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const path = (req.url ?? '').split('?')[0];
        if (path === '/robots.txt') {
          res.setHeader('Content-Type', 'text/plain; charset=utf-8');
          return res.end(robotsTxt(null));
        }
        if (path === '/sitemap.xml') {
          res.statusCode = 404;
          return res.end('Not found');
        }
        next();
      });
    },

    generateBundle: {
      // After Vite has added index.html to the bundle.
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html'];
        if (!index || index.type !== 'asset') this.error('seo: index.html is missing from the build');
        const html = String(index.source);
        const start = html.indexOf(START);
        const end = html.indexOf(END);
        if (start < 0 || end < 0) this.error('seo: add <!--seo--> inside <head> in index.html');
        const withTags = (page: SeoPage | null) => html.slice(0, start) + block(page, siteUrl) + html.slice(end + END.length);

        for (const page of PUBLIC_PAGES.slice(1)) {
          this.emitFile({ type: 'asset', fileName: page.file, source: withTags(page) });
        }
        this.emitFile({ type: 'asset', fileName: APP_SHELL_FILE, source: withTags(null) });
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) });
        if (siteUrl) this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl) });
      },
    },
  };
}
