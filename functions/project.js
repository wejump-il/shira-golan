// Old address, /project?id=<uuid> (sent to clients and by the WhatsApp bot): move to /projects/<name>.
import { findProject, isId } from '../lib/project-page.js';

export async function onRequest({ request, env, next }) {
  const url = new URL(request.url), id = (url.searchParams.get('id') || '').toLowerCase();
  if (!isId(id)) return next();
  const { p } = await findProject(env, x => x.id === id);
  if (!p) return next();
  const to = new URL(`/projects/${encodeURIComponent(p.slug)}`, url);
  const lang = url.searchParams.get('lang');
  if (lang === 'en' || lang === 'he') to.searchParams.set('lang', lang);
  return Response.redirect(to, 301);
}
