import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { headTags, isIndexable, normalizeSiteUrl, PUBLIC_PAGES, robotsTxt, sitemapXml } from '../config/seo.ts';

const SITE = 'https://www.heyyakku.com';

test('only an explicit production build is indexable', () => {
  assert.equal(isIndexable({ environment: 'production', vercelEnv: 'production' }), true);
  assert.equal(isIndexable({ environment: 'production', envValue: 'production' }), true);
  assert.equal(isIndexable({ environment: 'production', gitBranch: 'main' }), true);

  // Plain local build, unknown branch, and Vercel previews fail safe.
  assert.equal(isIndexable({ environment: 'production' }), false);
  assert.equal(isIndexable({ environment: 'production', gitBranch: 'feature/x' }), false);
  assert.equal(isIndexable({ environment: 'production', vercelEnv: 'preview' }), false);
  assert.equal(isIndexable({ environment: 'production', envValue: 'production', vercelEnv: 'preview' }), false);

  assert.equal(isIndexable({ environment: 'staging', vercelEnv: 'production' }), false);
  assert.equal(isIndexable({ environment: 'development', vercelEnv: 'production' }), false);
});

test('the configured production domain is valid', () => {
  const settings = JSON.parse(readFileSync(new URL('../config/appsettings.json', import.meta.url), 'utf8'));
  assert.equal(normalizeSiteUrl(settings.seo.siteUrl), SITE);
  assert.throws(() => normalizeSiteUrl(undefined));
  assert.throws(() => normalizeSiteUrl('http://localhost:5173'));
});

test('public pages have unique titles and descriptions, and their own canonical', () => {
  assert.equal(new Set(PUBLIC_PAGES.map((p) => p.title)).size, PUBLIC_PAGES.length);
  assert.equal(new Set(PUBLIC_PAGES.map((p) => p.description)).size, PUBLIC_PAGES.length);
  for (const page of PUBLIC_PAGES) {
    const head = headTags(page, SITE);
    assert.ok(head.includes('content="index, follow"'));
    assert.ok(head.includes(`<link rel="canonical" href="${SITE}${page.path}" />`));
    assert.ok(!head.includes('noindex'));
    assert.equal(head.match(/name="robots"/g)?.length, 1);
  }
});

test('non-production pages are noindex and carry no production URL', () => {
  for (const page of [...PUBLIC_PAGES, null]) {
    const head = headTags(page, null);
    assert.ok(head.includes('content="noindex, nofollow"'));
    assert.ok(!head.includes('canonical'));
    assert.ok(!head.includes('ld+json'));
    assert.ok(!head.includes('https://'));
  }
});

test('the app shell stays out of the index but keeps link preview tags', () => {
  const head = headTags(null, SITE);
  assert.ok(head.includes('content="noindex, nofollow"'));
  assert.ok(!head.includes('canonical'));
  assert.ok(!head.includes('og:url'));
  assert.ok(head.includes(`${SITE}/yakku_hero.png`));
});

test('robots.txt and sitemap', () => {
  assert.equal(robotsTxt(null), 'User-agent: *\nDisallow: /\n');
  assert.equal(robotsTxt(SITE), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);
  const xml = sitemapXml(SITE);
  assert.deepEqual(
    [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]),
    [`${SITE}/`, `${SITE}/policy`, `${SITE}/terms`, `${SITE}/account/delete`],
  );
  assert.ok(xml.includes('<lastmod>2026-11-12</lastmod>'));
});

test('vercel.json serves each public page its own file, and everything else the noindex shell', () => {
  const { rewrites } = JSON.parse(readFileSync(new URL('../vercel.json', import.meta.url), 'utf8'));
  for (const page of PUBLIC_PAGES.slice(1)) {
    assert.ok(rewrites.some((r: { source: string; destination: string }) => r.source === page.path && r.destination === `/${page.file}`));
  }
  assert.equal(rewrites.at(-1).destination, '/app.html');
});
