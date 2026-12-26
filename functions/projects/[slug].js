// /projects/<name>
import { findProject, render } from '../../lib/project-page.js';

export async function onRequest({ request, env, params }) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
  let slug = params.slug;
  try { slug = decodeURIComponent(slug); } catch {}
  const asset = path => env.ASSETS.fetch(new Request(new URL(path, request.url)));

  const { list, p } = await findProject(env, x => x.slug === slug);
  if (p) return render(await asset('/project'), p, env);
  // a link sent before the project got its English title, or before another project took the same name
  const { slugify } = globalThis.projectSlugs;
  const was = list && list.find(x => slugify(x.title_en) === slug || slugify(x.title) === slug);
  if (was) return Response.redirect(new URL(`/projects/${encodeURIComponent(was.slug)}`, request.url), 302);
  if (!list) { // database unreachable: the page's own script shows what it can, and search engines come back later
    const page = await asset('/project');
    const r = new Response(page.body, { status: 503, headers: page.headers });
    r.headers.set('Retry-After', '120');
    r.headers.set('Cache-Control', 'no-store');
    return r;
  }
  const nf = await asset('/404');
  return new Response(nf.body, { status: 404, headers: nf.headers });
}
