import '../slugs.js';

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const SITE = 'https://sgarch.co.il';
export const isId = v => ID.test(v);

/* visible projects, each with its address name. null when the database can't be reached. */
export async function projects(env, fresh) {
  if (!env.SB_ANON) return null;
  try {
    const r = await fetch(`${env.SB_URL}/rest/v1/projects?select=id,title,title_en,place,images&hidden=eq.false&order=sort.asc${fresh ? '&limit=1000' : ''}`, {
      headers: { apikey: env.SB_ANON, Authorization: `Bearer ${env.SB_ANON}` },
      ...(fresh ? {} : { cf: { cacheTtl: 60, cacheEverything: true } }),
      signal: AbortSignal.timeout(2500),
    });
    if (!r.ok) return null;
    const rows = await r.json();
    const names = globalThis.projectSlugs(rows);
    return rows.map(p => ({ ...p, slug: names[p.id] }));
  } catch { return null; }
}

/* a project published in the last minute may be missing from the cached list: ask again before saying "not found" */
export async function findProject(env, match) {
  const list = await projects(env);
  const hit = list && list.find(match);
  if (hit || !list) return { list, p: hit };
  const again = await projects(env, true);
  return { list: again, p: again && again.find(match) };
}

/* The project page gets its own title and share image, because WhatsApp and Google do not run the page's script. */
export function render(page, p, env) {
  const title = `${p.title} · שירה גולן אדריכלות`;
  const desc = p.place ? `${p.title}, ${p.place}. אדריכלות ועיצוב פנים.` : `${p.title}. אדריכלות ועיצוב פנים.`;
  const url = `${SITE}/projects/${encodeURIComponent(p.slug)}`;
  const img = Array.isArray(p.images) ? p.images.find(u => typeof u === 'string' && u.startsWith(`${env.SB_URL}/storage/v1/object/public/photos/`)) : null;
  const set = v => ({ element: el => el.setAttribute('content', v) });
  let head = `<link rel="canonical" href="${url}"><meta property="og:url" content="${url}">`;
  if (img) head += `<link rel="preload" as="image" href="${img.replace('/public/photos/', '/public/photos/w/').replace(/"/g, '%22')}" fetchpriority="high">`;

  let out = new HTMLRewriter()
    .on('title', { element: el => el.setInnerContent(title) })
    .on('meta[name="description"]', set(desc))
    .on('meta[property="og:title"]', set(title))
    .on('meta[property="og:description"]', set(desc))
    .on('head', { element: el => el.append(head, { html: true }) });
  if (img) out = out.on('meta[property="og:image"]', set(img)).on('meta[property^="og:image:"]', { element: el => el.remove() });

  const res = out.transform(page);
  const r = new Response(res.body, res);
  r.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=600');
  return r;
}
