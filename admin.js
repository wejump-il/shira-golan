/* GitHub Pages can't send frame-ancestors: refuse to run inside someone else's frame (clickjacking) */
if(top!==self)throw new Error('framed');
{
const C=window.SITE_CFG||{},app=document.getElementById('app'),hdA=document.getElementById('hdA');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const toastEl=document.getElementById('toast');let tT;
const toast=t=>{toastEl.textContent=t;toastEl.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>toastEl.classList.remove('on'),2600)};
const confirmDel=t=>new Promise(res=>{const d=document.getElementById('dlg');document.getElementById('dlgT').textContent=t;
  const y=document.getElementById('dlgY'),n=document.getElementById('dlgN');const done=v=>{d.close();y.onclick=n.onclick=null;res(v)};y.onclick=()=>done(true);n.onclick=()=>done(false);d.showModal()});

if(!C.url||!C.key||!window.supabase){
  app.innerHTML=`<div class="card cfg"><h1>המערכת עוד לא מחוברת</h1><p>צריך למלא את כתובת המסד והמפתח הציבורי בקובץ <code>config.js</code>.</p></div>`;
} else {
const sb=window.supabase.createClient(C.url,C.key);
let projects=[],cur=null,dirty=false,uploading=0,hasEn=false;
const sbar=document.getElementById('savebar'),stEl=document.getElementById('st');
const setDirty=v=>{dirty=v;stEl.textContent=uploading?`מעלה ${uploading} תמונות…`:(v?'יש שינויים שלא נשמרו':'הכל שמור');document.getElementById('save').disabled=!v||uploading>0};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});

function loginView(msg=''){
  sbar.hidden=true;hdA.innerHTML='';
  app.innerHTML=`<form class="card login" id="lf" novalidate><h1>כניסה</h1><p>מייל וסיסמה. אם אין סיסמה, השאירי ריק ונשלח קישור כניסה למייל.</p>
    <label class="f">כתובת מייל<input id="em" type="email" autocomplete="email" inputmode="email" required></label>
    <label class="f">סיסמה<input id="pw" type="password" autocomplete="current-password"></label>
    <button class="btn">כניסה</button><div class="msg" id="lm">${esc(msg)}</div></form>`;
  document.getElementById('lf').onsubmit=async e=>{e.preventDefault();const em=document.getElementById('em').value.trim(),lm=document.getElementById('lm');
    if(!/^\S+@\S+\.\S+$/.test(em)){lm.className='msg err';lm.textContent='כתובת המייל לא תקינה';return}
    const pw=document.getElementById('pw').value;
    if(pw){lm.className='msg';lm.textContent='נכנסת…';const {error}=await sb.auth.signInWithPassword({email:em,password:pw});
      if(error){lm.className='msg err';lm.textContent='המייל או הסיסמה לא נכונים'}else listView();return}
    lm.className='msg';lm.textContent='שולחת…';
    const {error}=await sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}});
    if(error){lm.className='msg err';lm.textContent='לא הצלחנו לשלוח. נסי שוב בעוד דקה.'}else{lm.className='msg ok';lm.textContent='נשלח! פתחי את המייל ולחצי על הקישור.'}};
}

async function load(){
  const {data,error}=await sb.from('projects').select('*').order('sort',{ascending:true});
  if(error){app.innerHTML=`<div class="card"><p class="msg err">לא הצלחנו לטעון את הפרויקטים.</p></div>`;return false}
  projects=data;hasEn=!data.length||'title_en' in data[0];return true;
}

async function listView(){
  cur=null;sbar.hidden=true;dirty=false;
  hdA.innerHTML=`<button class="btn ghost sm" id="out">יציאה</button>`;
  document.getElementById('out').onclick=async()=>{await sb.auth.signOut();loginView()};
  if(!await load())return;
  app.innerHTML=`<div class="top"><h1>הפרויקטים שלך</h1><div class="tb"><a class="btn ghost" href="./" target="_blank" rel="noopener noreferrer">לאתר</a><button class="btn" id="new">+ פרויקט חדש</button></div></div>
   <div class="list" id="list">${projects.length?projects.map((p,i)=>`<div class="row" data-id="${esc(p.id)}">
     ${p.images[0]?`<img src="${esc(p.images[0])}" alt="">`:'<div class="ph"></div>'}
     <div><b>${esc(p.title)}${p.hidden?'<span class="tag">מוסתר</span>':''}${p.big?'<span class="tag">גדול</span>':''}</b><small>${esc(p.place)}${p.place?', ':''}${p.images.length} תמונות</small></div>
     <div class="ord"><button data-mv="-1" aria-label="להזיז למעלה" ${i===0?'disabled':''}>↑</button><button data-mv="1" aria-label="להזיז למטה" ${i===projects.length-1?'disabled':''}>↓</button></div></div>`).join(''):'<div class="empty">עוד אין פרויקטים. צרי את הראשון.</div>'}</div>`;
  igSection();
  document.getElementById('new').onclick=()=>editView({id:null,title:'',place:'',title_en:'',place_en:'',images:[],hidden:false,big:false,sort:(projects[0]?.sort??1)-1});
  document.getElementById('list').onclick=async e=>{const r=e.target.closest('.row');if(!r)return;const p=projects.find(x=>x.id===r.dataset.id);
    const mv=e.target.closest('[data-mv]');
    if(mv){e.stopPropagation();const i=projects.indexOf(p),j=i+ +mv.dataset.mv;if(j<0||j>=projects.length)return;
      const a=projects[i],b=projects[j];const sa=a.sort,sbb=b.sort===sa?sa+(+mv.dataset.mv):b.sort;
      await sb.from('projects').update({sort:sbb}).eq('id',a.id);await sb.from('projects').update({sort:sa}).eq('id',b.id);
      toast('הסדר עודכן באתר');listView();return}
    editView(JSON.parse(JSON.stringify(p)));};
}

function resize(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const M=2000,s=Math.min(1,M/Math.max(img.width,img.height));
  const c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  c.toBlob(b=>b?res(b):rej(new Error('resize')),'image/jpeg',.85);URL.revokeObjectURL(img.src)};img.onerror=rej;img.src=URL.createObjectURL(file)})}

function editView(p){
  cur=p;sbar.hidden=false;setDirty(!p.id);
  const pending=[];
  const draw=()=>{
    app.innerHTML=`<button class="back" id="bk">→ לכל הפרויקטים</button>
     <div class="card ed"><h1>${p.id?'עריכת פרויקט':'פרויקט חדש'}</h1>
      <div class="fields"><label class="f">שם הפרויקט<input id="ti" value="${esc(p.title)}" placeholder="למשל: דירה בקטמון"></label>
      <label class="f">מיקום ופרטים<input id="pl" value="${esc(p.place)}" placeholder="למשל: ירושלים, 4 חדרים"></label>
      ${hasEn?`<label class="f">שם באנגלית<input id="te" dir="ltr" value="${esc(p.title_en||'')}" placeholder="e.g. Apartment in Katamon"></label>
      <label class="f">מיקום באנגלית<input id="pe" dir="ltr" value="${esc(p.place_en||'')}" placeholder="e.g. Jerusalem, 4 rooms"></label>`:''}</div>
      ${hasEn?'<p class="hint">באתר באנגלית. אם ריק, יוצג השם בעברית.</p>':''}
      <div class="toggles"><label class="tg"><input type="checkbox" id="hd" ${p.hidden?'checked':''}>להסתיר מהאתר</label><label class="tg"><input type="checkbox" id="bg" ${p.big?'checked':''}>להציג בגדול בעמוד הבית</label></div>
      <h2>תמונות</h2><p class="hint lg">התמונה הראשונה היא תמונת השער. אפשר לגרור תמונות לכאן.</p>
      <div class="ph-grid" id="pg">${p.images.map((u,i)=>`<div class="pt"><img src="${esc(u)}" alt="תמונה ${i+1}">${i===0?'<span class="cover">שער</span>':''}
        <div class="acts">${i?`<button data-a="cover" data-i="${i}">לשער</button>`:''}${i?`<button data-a="l" data-i="${i}" aria-label="קודם">→</button>`:''}${i<p.images.length-1?`<button data-a="r" data-i="${i}" aria-label="הבא">←</button>`:''}<button class="del" data-a="del" data-i="${i}" aria-label="למחוק תמונה">מחיקה</button></div></div>`).join('')}
        ${pending.map(x=>`<div class="pt up"><img src="${x.prev}" alt=""><div class="bar" data-pct="${x.pct}"></div></div>`).join('')}
        <button class="add" id="add"><span>+</span>הוספת תמונות</button></div>
      ${p.id?`<div class="dz"><button class="btn danger" id="delP">למחוק את הפרויקט</button></div>`:''}</div>`;
    app.querySelectorAll('.bar').forEach(b=>b.style.transform=`scaleX(${b.dataset.pct})`);
    const ti=document.getElementById('ti'),pl=document.getElementById('pl');
    ti.oninput=()=>{p.title=ti.value;setDirty(true)};pl.oninput=()=>{p.place=pl.value;setDirty(true)};
    const te=document.getElementById('te'),pe=document.getElementById('pe');if(te){te.oninput=()=>{p.title_en=te.value;setDirty(true)};pe.oninput=()=>{p.place_en=pe.value;setDirty(true)}}
    document.getElementById('hd').onchange=e=>{p.hidden=e.target.checked;setDirty(true)};
    document.getElementById('bg').onchange=e=>{p.big=e.target.checked;setDirty(true)};
    document.getElementById('bk').onclick=back;
    const add=document.getElementById('add'),fi=document.getElementById('file');
    add.onclick=()=>fi.click();fi.onchange=()=>{upload([...fi.files]);fi.value=''};
    add.ondragover=e=>{e.preventDefault();add.classList.add('drag')};add.ondragleave=()=>add.classList.remove('drag');
    add.ondrop=e=>{e.preventDefault();add.classList.remove('drag');upload([...e.dataTransfer.files].filter(f=>f.type.startsWith('image/')))};
    document.getElementById('pg').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const i=+b.dataset.i,a=b.dataset.a,im=p.images;
      if(a==='cover'){im.unshift(im.splice(i,1)[0])}else if(a==='l'){[im[i-1],im[i]]=[im[i],im[i-1]]}else if(a==='r'){[im[i+1],im[i]]=[im[i],im[i+1]]}
      else if(a==='del'){if(!await confirmDel('למחוק את התמונה מהפרויקט?'))return;p.removed=(p.removed||[]).concat(im.splice(i,1))}
      setDirty(true);draw()};
    const dp=document.getElementById('delP');if(dp)dp.onclick=async()=>{if(!await confirmDel(`למחוק את "${p.title}" לגמרי? אי אפשר לבטל.`))return;
      const {error}=await sb.from('projects').delete().eq('id',p.id);if(error){toast('המחיקה נכשלה');return}
      await removeFiles(p.images);dirty=false;toast('הפרויקט נמחק');listView()};
  };
  async function upload(files){
    if(!files.length)return;uploading+=files.length;setDirty(true);
    const folder=p.id||('new-'+Date.now());
    await Promise.all(files.map(async(f,k)=>{const x={prev:URL.createObjectURL(f),pct:.1};pending.push(x);draw();
      try{const blob=await resize(f);x.pct=.5;draw();
        const path=`${folder}/${Date.now()}-${k}.jpg`;
        const {error}=await sb.storage.from('photos').upload(path,blob,{contentType:'image/jpeg',cacheControl:'31536000'});
        if(error)throw error;p.images.push(sb.storage.from('photos').getPublicUrl(path).data.publicUrl);
      }catch(err){toast('תמונה אחת לא עלתה, נסי שוב')}
      pending.splice(pending.indexOf(x),1);URL.revokeObjectURL(x.prev);uploading--;setDirty(true);draw()}));
  }
  draw();
}
/* Instagram inbox: posts pulled daily by the ig-sync function, each one "publish" or "skip" */
const fnErr=async r=>{try{return (await r.error.context.json()).error||r.error.message}catch(e){return r.error?.message||'שגיאה'}};
const igLink=u=>/^https:\/\/www\.instagram\.com\/[\w/-]+$/.test(u||'')?`<a class="lk" href="${esc(u)}" target="_blank" rel="noopener noreferrer">לפוסט ↗</a>`:'';
const fmtD=d=>d?new Date(d).toLocaleDateString('he-IL',{day:'numeric',month:'numeric',year:'numeric'}):'';
async function igSection(){
  const {data:inbox,error}=await sb.from('ig_inbox').select('*').eq('status','new').order('taken_at',{ascending:false});
  if(error||cur)return; /* table not created yet, or already left the list */
  let st=null;try{const r=await sb.functions.invoke('ig-sync',{body:{action:'status'}});if(!r.error)st=r.data}catch(e){}
  if(cur||!document.getElementById('list'))return;
  const box=document.createElement('section');box.className='ig';
  let head='';
  if(!st) head=`<p class="s">הסנכרון עם אינסטגרם עוד לא הותקן.</p>`;
  else if(!st.connected) head=`<p class="s">כדי למשוך פוסטים, מדביקים כאן פעם אחת את הטוקן של אינסטגרם.</p>
    <form class="cn" id="igc"><input id="igt" type="password" autocomplete="off" placeholder="Instagram access token" aria-label="טוקן אינסטגרם"><button class="btn">חיבור</button></form>`;
  else head=`<p class="s">מחובר ל-@${esc(st.username||'')}. ${st.last_sync_at?`נבדק לאחרונה ${fmtD(st.last_sync_at)}.`:'עוד לא נבדק.'} על כל פוסט חדש הבוט שואל בקבוצת הוואטסאפ ✨.</p>
    ${st.last_error?`<p class="s err">התקלה האחרונה: ${esc(st.last_error)}</p>`:''}`;
  box.innerHTML=`<div class="ihd"><h2>מאינסטגרם${inbox.length?` (${inbox.length})`:''}</h2>${st?.connected?'<button class="btn ghost sm" id="igs">לבדוק עכשיו</button>':''}</div>${head}
    <div class="list">${inbox.map(it=>`<div class="igc" data-ig="${esc(it.ig_id)}"><img src="${esc(it.images[0]||'')}" alt="" loading="lazy">
      <div><b>${esc(it.title||it.title_en||'בלי כותרת')}</b><small>${it.images.length} תמונות · ${fmtD(it.taken_at)}</small>
      <p>${esc(it.caption)}</p>
      <div class="a"><button class="btn" data-a="pub">פרסום באתר</button><button class="btn ghost" data-a="skip">דילוג</button>${igLink(it.permalink)}</div></div></div>`).join('')
      ||(st?.connected?'<div class="empty sm">אין פוסטים חדשים.</div>':'')}</div>
    ${st?.connected?'<button class="more" id="igSk">פוסטים שדילגת עליהם ←</button><div class="list sk" id="igSkL"></div>':''}`;
  app.querySelector('.top').after(box);
  const cf=document.getElementById('igc');if(cf)cf.onsubmit=async e=>{e.preventDefault();const t=document.getElementById('igt').value.trim();if(!t)return;
    toast('בודקת את הטוקן…');const r=await sb.functions.invoke('ig-sync',{body:{action:'set_token',token:t}});
    if(r.error){toast('הטוקן לא התקבל: '+await fnErr(r));return}toast('מחובר ל-@'+r.data.username+'. מעכשיו יגיעו פוסטים חדשים');listView()};
  const sy=document.getElementById('igs');if(sy)sy.onclick=async()=>{sy.disabled=true;sy.textContent='בודקת…';
    const r=await sb.functions.invoke('ig-sync',{body:{action:'sync'}});
    if(r.error){toast('הבדיקה נכשלה: '+await fnErr(r))}else{const d=r.data;toast(d.added?`${d.added} פוסטים חדשים${d.published?`, ${d.published} כבר באתר`:''}${d.more?'. יש עוד, לחצי שוב':''}`:'אין פוסטים חדשים')}
    listView()};
  /* skipped posts (including everything that was on Instagram before connecting) can be brought back */
  const sk=document.getElementById('igSk');if(sk)sk.onclick=async()=>{sk.disabled=true;
    const {data:rows,error}=await sb.from('ig_inbox').select('*').eq('status','skipped').neq('media_type','VIDEO').order('taken_at',{ascending:false}).limit(40);
    const L=document.getElementById('igSkL');if(error){toast('לא הצלחנו לטעון');sk.disabled=false;return}sk.remove();
    L.innerHTML=rows.length?rows.map(it=>`<div class="igc" data-ig="${esc(it.ig_id)}">${it.images[0]?`<img src="${esc(it.images[0])}" alt="" loading="lazy">`:'<div class="ph"></div>'}
      <div><b>${esc(it.title||it.title_en||'בלי כותרת')}</b><small>${fmtD(it.taken_at)}</small><p>${esc(it.caption)}</p>
      <div class="a"><button class="btn ghost" data-a="back">להחזיר לרשימה</button>${igLink(it.permalink)}</div></div></div>`).join(''):'<div class="empty sm">אין פוסטים שדילגת עליהם.</div>';
    L.onclick=async e=>{const b=e.target.closest('[data-a="back"]');if(!b)return;b.disabled=true;b.textContent='מחזירה…';
      const r=await sb.functions.invoke('ig-sync',{body:{action:'restore',ig_id:b.closest('.igc').dataset.ig}});
      if(r.error){toast('לא הצלחנו להחזיר: '+await fnErr(r));b.disabled=false;b.textContent='להחזיר לרשימה';return}
      toast('הפוסט חזר לרשימה');listView()}};
  box.querySelector('.list').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const id=b.closest('.igc').dataset.ig,it=inbox.find(x=>x.ig_id===id);
    if(b.dataset.a==='skip'){const {error}=await sb.from('ig_inbox').update({status:'skipped'}).eq('ig_id',id);if(error){toast('לא הצלחנו לדלג');return}
      b.closest('.igc').remove();toast('דילגנו על הפוסט');return}
    editView({id:null,title:it.title,place:'',title_en:it.title_en,place_en:'',images:[...it.images],hidden:false,big:false,sort:(projects[0]?.sort??1)-1,_inbox:id})};
}
async function removeFiles(urls){const mark='/object/public/photos/';const paths=(urls||[]).filter(u=>u.includes(mark)).map(u=>decodeURIComponent(u.split(mark)[1]));if(paths.length)await sb.storage.from('photos').remove(paths)}
async function back(){if(dirty&&!await confirmDel('לצאת בלי לשמור את השינויים?'))return;dirty=false;listView()}
document.getElementById('cancel').onclick=back;
document.getElementById('save').onclick=async()=>{const p=cur;if(!p)return;
  if(!p.title.trim()){toast('צריך לתת שם לפרויקט');document.getElementById('ti')?.focus();return}
  const row={title:p.title.trim(),place:p.place.trim(),images:p.images,hidden:p.hidden,big:p.big,sort:p.sort,updated_at:new Date().toISOString()};
  if(hasEn){row.title_en=(p.title_en||'').trim();row.place_en=(p.place_en||'').trim()}
  document.getElementById('save').disabled=true;stEl.textContent='שומרת…';
  const q=p.id?sb.from('projects').update(row).eq('id',p.id).select().single():sb.from('projects').insert(row).select().single();
  const {data,error}=await q;
  if(error){stEl.textContent='השמירה נכשלה, נסי שוב';document.getElementById('save').disabled=false;return}
  if(p.removed){await removeFiles(p.removed);p.removed=null}
  if(p._inbox){await sb.from('ig_inbox').update({status:'published',project_id:data.id}).eq('ig_id',p._inbox);p._inbox=null}
  Object.assign(p,data);setDirty(false);toast('נשמר. זה כבר באתר ✓');
};

sb.auth.onAuthStateChange((ev,session)=>{if(ev==='SIGNED_IN'&&!projects.length&&!cur)listView()});
(async()=>{const {data:{session}}=await sb.auth.getSession();
  if(location.hash.includes('error')){history.replaceState(null,'',location.pathname);loginView('הקישור פג תוקף. שלחי חדש.');return}
  session?listView():loginView()})();
}
}
