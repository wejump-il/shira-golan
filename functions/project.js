// Project pages get their own title and share image, because WhatsApp and Google do not run the page's script.
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function project(env, id) {
  const q = `${env.SB_URL}/rest/v1/projects?select=title,place,images&hidden=eq.false&id=eq.${id}`;
  const r = await fetch(q, {
    headers: { apikey: env.SB_ANON, Authorization: `Bearer ${env.SB_ANON}` },
    cf: { cacheTtl: 60, cacheEverything: true },
    signal: AbortSignal.timeout(2500),
  });
  if (!r.ok) return null;
  const [p] = await r.json();
  return p || null;
}

export async function onRequestGet({ request, env }) {
  const page = await env.ASSETS.fetch(request);
  const id = new URL(request.url).searchParams.get('id') || '';
  if (!page.ok || !ID.test(id) || !env.SB_ANON) return page;

  let p;
  try { p = await project(env, id); } catch { return page; }
  if (!p || typeof p.title !== 'string') return page;

  const title = `${p.title} · שירה גולן אדריכלות`;
  const desc = p.place ? `${p.title}, ${p.place}. אדריכלות ועיצוב פנים.` : `${p.title}. אדריכלות ועיצוב פנים.`;
  const img = Array.isArray(p.images) ? p.images.find(u => typeof u === 'string' && u.startsWith(`${env.SB_URL}/storage/v1/object/public/photos/`)) : null;
  const set = v => ({ element: el => el.setAttribute('content', v) });

  let out = new HTMLRewriter()
    .on('title', { element: el => el.setInnerContent(title) })
    .on('meta[name="description"]', set(desc))
    .on('meta[property="og:title"]', set(title))
    .on('meta[property="og:description"]', set(desc));
  if (img) {
    const small = img.replace('/public/photos/', '/public/photos/w/');
    out = out
      .on('meta[property="og:image"]', set(img))
      .on('meta[property^="og:image:"]', { element: el => el.remove() })
      .on('head', { element: el => el.append(`<link rel="preload" as="image" href="${small.replace(/"/g, '%22')}" fetchpriority="high">`, { html: true }) });
  }

  const res = out.transform(page);
  const r = new Response(res.body, res);
  r.headers.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=600');
  return r;
}
