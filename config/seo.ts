// Pure SEO helpers (no Vite or filesystem access) so they can be unit tested (tests/seo.test.ts).
// Only an explicit production build is indexable; everything else gets noindex.

import { PRIVACY_POLICY_LAST_UPDATED } from '../src/content/privacyPolicy.ts';
import { TERMS_OF_SERVICE_LAST_UPDATED } from '../src/content/termsOfService.ts';
import type { AppEnvironment } from './appConfig.ts';

const SITE_NAME = 'Yakku';
const LEGAL_NAME = 'Yakku Technologies Private Limited';
const CONTACT_EMAIL = 'contact@heyyakku.com';
const THEME_COLOR = '#D12D62';
const OG_IMAGE = { path: '/yakku_hero.png', width: 1200, height: 630, alt: "Yakku. Ask what you're really thinking." };

export interface SeoPage {
  /** URL path. */
  path: string;
  /** HTML file the build writes for it. */
  file: string;
  title: string;
  description: string;
  /** YYYY-MM-DD, only where the page states its own date. */
  lastModified?: string;
}

const HOME_TITLE = 'Yakku — Anonymous Polling for Gen Z';
const HOME_DESCRIPTION =
  'Engage in anonymous polling with Yakku, designed for Gen Z to create and share polls effortlessly, ensuring honest feedback without revealing identities.';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** "12 November 2026" -> "2026-11-12". */
export function isoDate(text: string): string | undefined {
  const match = /^(\d{1,2}) ([A-Za-z]+) (\d{4})$/.exec(text.trim());
  const month = match ? MONTHS.indexOf(match[2].toLowerCase()) + 1 : 0;
  if (!match || !month) return undefined;
  return `${match[3]}-${String(month).padStart(2, '0')}-${match[1].padStart(2, '0')}`;
}

/**
 * The pages search engines may index, and the whole sitemap. Add a page here (and a rewrite for it
 * in vercel.json) only if it is public and has its own content. Shared cards, sign-in and the
 * create flows stay out.
 */
export const PUBLIC_PAGES: readonly SeoPage[] = [
  { path: '/', file: 'index.html', title: HOME_TITLE, description: HOME_DESCRIPTION },
  {
    path: '/policy',
    file: 'policy.html',
    title: 'Privacy Policy — Yakku',
    description: `How ${LEGAL_NAME} collects, uses, shares and protects your personal data when you use Yakku.`,
    lastModified: isoDate(PRIVACY_POLICY_LAST_UPDATED),
  },
  {
    path: '/terms',
    file: 'terms.html',
    title: 'Terms of Service — Yakku',
    description: `The terms from ${LEGAL_NAME} that apply when you use the Yakku app and website.`,
    lastModified: isoDate(TERMS_OF_SERVICE_LAST_UPDATED),
  },
  {
    path: '/account/delete',
    file: 'account-delete.html',
    title: 'Delete your account — Yakku',
    description: 'Delete your Yakku account and its data: what is removed, what may be kept, and how to request it.',
  },
];

/** Served for every other route: shared cards, sign-in, create flows and unknown paths. */
export const APP_SHELL_FILE = 'app.html';

/**
 * Fails safe: production must be stated, not assumed. A Vercel build must be a Production
 * deployment; elsewhere VITE_ENVIRONMENT=production or the `main` branch is needed. A plain local
 * build resolves to "production" for app config, but is not indexable.
 */
export function isIndexable(input: {
  environment: AppEnvironment;
  envValue?: string;
  gitBranch?: string;
  vercelEnv?: string;
}): boolean {
  if (input.environment !== 'production') return false;
  if (input.vercelEnv) return input.vercelEnv === 'production';
  return input.envValue?.trim().toLowerCase() === 'production' || input.gitBranch?.trim() === 'main';
}

/** The production origin, without a trailing slash. Throws rather than publishing a wrong one. */
export function normalizeSiteUrl(value: string | undefined): string {
  const url = (value ?? '').trim().replace(/\/+$/, '');
  if (!/^https:\/\/[a-z0-9.-]+\.[a-z]{2,}$/i.test(url)) {
    throw new Error(`seo.siteUrl in config/appsettings.json must be an https origin, got "${value ?? ''}".`);
  }
  return url;
}

const escapeAttr = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const meta = (key: 'name' | 'property', name: string, content: string) =>
  `<meta ${key}="${name}" content="${escapeAttr(content)}" />`;

function structuredData(siteUrl: string) {
  const organization = `${siteUrl}/#organization`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': organization,
        name: SITE_NAME,
        legalName: LEGAL_NAME,
        url: `${siteUrl}/`,
        logo: `${siteUrl}/appIcon.png`,
        email: CONTACT_EMAIL,
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        name: SITE_NAME,
        url: `${siteUrl}/`,
        publisher: { '@id': organization },
      },
    ],
  };
}

/**
 * The tags for one HTML file. `page` is null for the app shell. `siteUrl` is the production origin
 * and is passed only when indexing is on, so other builds can't contain production URLs.
 */
export function headTags(page: SeoPage | null, siteUrl: string | null): string {
  const title = page?.title ?? HOME_TITLE;
  const description = page?.description ?? HOME_DESCRIPTION;
  const canonical = siteUrl && page ? `${siteUrl}${page.path}` : null;
  const image = siteUrl ? `${siteUrl}${OG_IMAGE.path}` : null;

  const tags = [
    `<title>${escapeAttr(title)}</title>`,
    meta('name', 'description', description),
    meta('name', 'robots', canonical ? 'index, follow' : 'noindex, nofollow'),
    meta('name', 'theme-color', THEME_COLOR),
    canonical ? `<link rel="canonical" href="${canonical}" />` : null,
    // Link previews (WhatsApp etc.) use these even on pages that are not indexed.
    meta('property', 'og:type', 'website'),
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:title', title),
    meta('property', 'og:description', description),
    // No og:url on the app shell: previewers would treat every shared card as that one address.
    canonical ? meta('property', 'og:url', canonical) : null,
    image ? meta('property', 'og:image', image) : null,
    image ? meta('property', 'og:image:width', String(OG_IMAGE.width)) : null,
    image ? meta('property', 'og:image:height', String(OG_IMAGE.height)) : null,
    image ? meta('property', 'og:image:alt', OG_IMAGE.alt) : null,
    meta('name', 'twitter:card', image ? 'summary_large_image' : 'summary'),
    meta('name', 'twitter:title', title),
    meta('name', 'twitter:description', description),
    image ? meta('name', 'twitter:image', image) : null,
    canonical && page?.path === '/'
      ? `<script type="application/ld+json">${JSON.stringify(structuredData(siteUrl!)).replace(/</g, '\\u003c')}</script>`
      : null,
  ];
  return tags.filter(Boolean).join('\n    ');
}

/** `siteUrl` is null for non-production builds, which block all crawling. */
export function robotsTxt(siteUrl: string | null): string {
  return siteUrl
    ? `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
}

export function sitemapXml(siteUrl: string): string {
  const urls = PUBLIC_PAGES.map((page) => {
    const lastmod = page.lastModified ? `\n    <lastmod>${page.lastModified}</lastmod>` : '';
    return `  <url>\n    <loc>${siteUrl}${page.path}</loc>${lastmod}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
}
