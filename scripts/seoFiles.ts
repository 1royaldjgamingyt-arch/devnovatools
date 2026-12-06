import fs from 'fs';
import path from 'path';
import { TOOL_CATEGORIES } from '../src/data/categories';
import { TOOLS_REGISTRY } from '../src/data/toolsRegistry';

interface SitemapEntry {
  loc: string;
  lastmod: string;
  changefreq: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function resolveProductionSiteUrl(envSiteUrl?: string): string {
  const raw = (envSiteUrl || 'https://devnovatools.com').trim();
  return raw.replace(/\/+$/, '');
}

export function buildSitemapXml(siteUrl: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const seenUrls = new Set<string>();
  const entries: SitemapEntry[] = [];

  const addEntry = (
    pathname: string,
    lastmod: string,
    changefreq: SitemapEntry['changefreq'],
    priority: string
  ) => {
    const cleanPath = pathname === '/' ? '/' : `/${pathname.replace(/^\/+|\/+$/g, '')}`;
    const loc = `${siteUrl}${cleanPath}`;
    if (seenUrls.has(loc)) return;
    seenUrls.add(loc);
    entries.push({ loc, lastmod, changefreq, priority });
  };

  // Core homepage & directory
  addEntry('/', today, 'weekly', '1.0');
  addEntry('/tools', today, 'weekly', '0.9');

  // Implemented tools ONLY (never include coming-soon tools)
  const implementedTools = TOOLS_REGISTRY.filter((tool) => tool.status === 'available');

  // Active category landing pages (only categories containing >= 1 implemented tool)
  const activeCategoryIds = new Set(implementedTools.map((tool) => tool.category));
  for (const category of TOOL_CATEGORIES) {
    if (activeCategoryIds.has(category.id)) {
      addEntry(`/category/${category.slug}`, today, 'weekly', '0.85');
    }
  }

  for (const tool of implementedTools) {
    addEntry(`/tool/${tool.slug}`, tool.addedAt || today, 'monthly', tool.popular ? '0.9' : '0.8');
  }

  // Required public info & legal pages
  addEntry('/about', today, 'monthly', '0.6');
  addEntry('/contact', today, 'monthly', '0.6');
  addEntry('/privacy', today, 'monthly', '0.5');
  addEntry('/terms', today, 'monthly', '0.5');
  addEntry('/disclaimer', today, 'monthly', '0.4');
  addEntry('/cookie-policy', today, 'monthly', '0.4');

  const urlsXml = entries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${entry.lastmod}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>
`;
}

export function buildRobotsTxt(siteUrl: string): string {
  return `User-agent: *
Allow: /
Disallow: /*?q=

Sitemap: ${siteUrl}/sitemap.xml
`;
}

export function writeSeoFiles(rootDir: string, envSiteUrl?: string): void {
  const siteUrl = resolveProductionSiteUrl(envSiteUrl);
  const publicDir = path.resolve(rootDir, 'public');
  fs.mkdirSync(publicDir, { recursive: true });

  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), buildSitemapXml(siteUrl), 'utf-8');
  fs.writeFileSync(path.join(publicDir, 'robots.txt'), buildRobotsTxt(siteUrl), 'utf-8');
}
