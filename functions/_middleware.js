// Old WordPress addresses (indexed by Google, linked from the Google profile) move to the new pages.
const HOME = '/', PROJECTS = '/#projects';
const OLD = {
  '/about/': '/about', '/about-me/': '/about',
  '/process/': '/process', '/services/': '/process',
  '/contact/': '/#contact',
  '/works/': PROJECTS, '/works/portfolio-details/': PROJECTS, '/category/פרויקטים/': PROJECTS,
  '/רחביה/': PROJECTS, '/רחביה-2/': PROJECTS, '/הדמיית-וילה-בשלבי-תכנון-מתקדמים-בדרום/': PROJECTS,
  '/שידרוג-דירת-קבלן-בגבעת-זאב/': PROJECTS, '/שידרוג-דירת-קבלן/': PROJECTS, '/דירת-נופש-בירושלים/': PROJECTS,
  '/דירת-יוקרה-בבנין-בוטיק-בשכונת-רחביה/': PROJECTS, '/דירת-יוקרה-בבנין-בוטיק-בשכונת-רחביה-2/': PROJECTS,
};
const WP = /^\/(main|בלוג|video-blog|3-2|קמיוניקה|feed|category|tag|author|wp-content|כל-מה-שצריך-לדעת-על-תכנון-מטבח-2|איך-לעצב-בית-נקי-שגם-ישאר-נקי)(\/|$)/;

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
  const to = OLD[path] || (WP.test(path) ? HOME : null);
  if (to) return Response.redirect(new URL(to, url.origin).toString(), 301);

  const res = await next();
  if (url.hostname.endsWith('.pages.dev')) {
    const r = new Response(res.body, res);
    r.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return r;
  }
  return res;
}
