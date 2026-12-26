// The static pages plus every visible project. Falls back to the static sitemap.xml.
import { projects, SITE } from '../lib/project-page.js';

export async function onRequestGet({ env, next }) {
  const list = await projects(env);
  if (!list) return next();
  const urls = ['/', '/about', '/process', '/accessibility', ...list.map(p => `/projects/${encodeURIComponent(p.slug)}`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${SITE}${u}</loc></url>`).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}
