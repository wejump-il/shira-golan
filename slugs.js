/* Project addresses: /projects/<name>. Used by the browser (site.js) and by the Cloudflare functions.
   The names below are fixed, so renaming a project never breaks a link that was already sent.
   Any other project gets its English title (or the Hebrew one when there is no English). */
(()=>{
const FIXED={
 '7f91376a-88be-4f07-b5e4-83cf7f15f751':'sloped-ceiling-penthouse',
 'bd83ee00-4a0b-468f-b2ae-680c8eaa754c':'shaarei-hesed-apartment',
 'fcf1b8a4-70c9-4dfb-b5ad-851dd566c5c9':'efrat-villa',
 'f757bee3-0003-46aa-8fb0-4edc74da0a2c':'ramat-beit-shemesh-apartment',
 '2224b2e3-b373-4e4f-b5fa-dd2bb995a915':'beit-shemesh-penthouse',
 '75688ebc-f17c-4a08-9191-40af3c2e27f9':'givat-zeev-apartment',
 '80f397f7-e091-4436-93af-0d26fa67f658':'rehavia-boutique-building'
};
const slugify=t=>String(t||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9\u05d0-\u05ea]+/g,m=>/^['’"״׳\u0300-\u036f\u0591-\u05c7]+$/.test(m)?'':'-').replace(/^-+|-+$/g,'').slice(0,60).replace(/-+$/,'');
/* rows: [{id,title,title_en}] -> {id: name}. Projects that share a name each get a piece of their id,
   so the order in the admin never decides which one a link opens. */
const base=r=>slugify(r.title_en)||slugify(r.title)||String(r.id).slice(0,8);
globalThis.projectSlugs=rows=>{
  const n={},out={};Object.values(FIXED).forEach(s=>n[s]=1);
  const free=rows.filter(r=>!FIXED[r.id]);free.forEach(r=>{const s=base(r);n[s]=(n[s]||0)+1});
  for(const r of rows){const s=base(r);out[r.id]=FIXED[r.id]||(n[s]>1?s+'-'+String(r.id).slice(0,4):s)}
  return out};
globalThis.projectSlugs.slugify=slugify;
})();
