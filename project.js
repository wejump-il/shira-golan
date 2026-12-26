const S=window.SITE,id=new URLSearchParams(location.search).get('id')||'';
/* /projects/<name>; ?id= is the old address */
let name='';try{name=decodeURIComponent((location.pathname.match(/^\/projects\/([^/]+)/)||[])[1]||'')}catch(e){}
let P=null,p=null;
const pg=document.getElementById('pg'),nx=document.getElementById('nx');
function render(){
  if(!P)return;
  if(!p){document.getElementById('pt').textContent=S.offline()?(S.en()?'The project could not be loaded. Please try again shortly.':'לא הצלחנו לטעון את הפרויקט. אפשר לנסות שוב בעוד רגע.'):(S.en()?'Project not found':'הפרויקט לא נמצא');document.getElementById('miss').hidden=false;return}
  const t=S.tt(p);document.getElementById('pt').textContent=t;document.getElementById('pp').textContent=S.mm(p);
  document.getElementById('pn').textContent=p.img.length>1?(S.en()?`${p.img.length} photos`:`${p.img.length} תמונות`):'';
  document.title=t+(S.en()?' · Shira Golan Architecture':' · שירה גולן אדריכלות');
  const im=(n,k)=>`<button data-k="${k}" aria-label="${S.esc(S.en()?`Open photo ${k+1} full screen`:`פתיחת תמונה ${k+1} במסך מלא`)}"><img src="${S.esc(S.sm(n))}" alt="${S.esc(S.alt(p))}, ${S.en()?'photo':'תמונה'} ${k+1}" ${k?'loading="lazy" decoding="async"':'fetchpriority="high"'}></button>`;
  pg.innerHTML=im(p.img[0],0)+(p.img.length>1?`<div class="rest">${p.img.slice(1).map((n,k)=>im(n,k+1)).join('')}</div>`:'');
  const q=P[(P.indexOf(p)+1)%P.length];
  if(q&&q!==p){nx.hidden=false;nx.href=S.purl(q);
    nx.innerHTML=`<div class="ph"><img src="${S.esc(S.sm(q.img[0]))}" alt="" loading="lazy" decoding="async"></div><div><small>${S.en()?'Next project':'הפרויקט הבא'}</small><b>${S.esc(S.tt(q))}</b><em>${S.esc(S.mm(q))}</em></div>`}
}
pg.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(b&&p)S.view(p,+b.dataset.k)});
S.projects().then(r=>{P=r;p=P.find(x=>name?x.slug===name:String(x.id)===id)||null;render()});
S.onLang(render);
