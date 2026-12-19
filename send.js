/* ---- הגדרות העסק ---- */
const CFG = {
  biz: 'שירה גולן · אדריכלות ועיצוב פנים',
  logo: 'logo-light.png',
  // הדף שהלקוח פותח (מפנה לגוגל). הקישורים שכבר נשלחו ימשיכו לעבוד גם כשנעדכן את הקישור לגוגל בתוכו.
  link: 'https://yairbib.github.io/shira-golan/review.html',
  site: 'https://yairbib.github.io/shira-golan/',
  // הכרטיס בגוגל עוד לא בבעלות שירה, אבל אפשר לכתוב בו ביקורת כבר עכשיו (review.html מפנה למפות)
  pending: false,
  msgs: {
    now: 'היי{שם}, כאן שירה גולן 🙂\nהיה לי ממש כיף לתכנן איתכם את הבית. אם נהניתם מהעבודה המשותפת, אשמח מאוד לכמה מילים בגוגל. זה לוקח דקה ועוזר למשפחות אחרות למצוא אותי:\n{קישור}',
    old: 'היי{שם}, כאן המשרד של שירה גולן 🙂\nשמחנו מאוד לעבוד איתכם, ומקווים שאתם נהנים מהבית.\nאנחנו בונים עכשיו את פרופיל העסק של שירה בגוגל, וממש יעזור לנו אם תיכנסו לחצי דקה ותשאירו דירוג, ואם יש לכם כוח גם כמה מילים על החוויה:\n{קישור}\n\nובהזדמנות, מוזמנים להציץ באתר החדש שלנו עם הפרויקטים האחרונים:\n{אתר}\n\nתודה רבה!'
  }
};
/* ---- מכאן קוד משותף לכל העסקים ---- */
const $ = id => document.getElementById(id);
const KEY = 'reviewSender:' + location.pathname;
const store = { queue: [] };
try {
  const q = JSON.parse(localStorage.getItem(KEY) || '{}').queue;
  if (Array.isArray(q)) store.queue = q.filter(x => x && typeof x === 'object')
    .map(x => ({ name: String(x.name || ''), phone: String(x.phone || ''), sent: +x.sent || 0 }));
} catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
let kind = 'now', edited = false;

$('logo').src = CFG.logo; $('logo').alt = CFG.biz; $('qrBiz').textContent = CFG.biz;
$('pending').hidden = !CFG.pending;

function toast(t){ const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), 2200); }
function firstName(n){ return (n || '').trim().split(/\s+/)[0] || ''; }
function compose(name, k){ const f = firstName(name); return CFG.msgs[k || kind].replace('{שם}', () => f ? ' ' + f : '').replace('{קישור}', CFG.link).replace('{אתר}', CFG.site); }
// 050-123 4567 / +972 50... / 972... → 97250...; מחזיר '' אם ריק ו-null אם לא תקין
function normPhone(p){
  let d = (p || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '972' + d.slice(1);
  if (!d.startsWith('972')) return d.length >= 8 && d.length <= 15 ? d : null; // מספר מחו"ל עם קידומת
  return /^972(5\d{8}|[2-9]\d{7})$/.test(d) ? d : null;
}
function waUrl(phone, text){ return 'https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(text); }

function refresh(){
  if (!edited) $('msg').value = compose($('name').value);
  const p = normPhone($('phone').value);
  $('perr').hidden = p !== null;
  $('send').href = waUrl(p || '', $('msg').value);
  $('sendTx').textContent = p ? 'שליחה בוואטסאפ' + (firstName($('name').value) ? ' ל' + firstName($('name').value) : '') : 'בחירת איש קשר בוואטסאפ';
}
document.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
  kind = b.dataset.kind; edited = false;
  document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
  refresh();
});
// ?k=old opens straight on the old-client message (the link we send Shira for the old-clients round)
{ const k = new URLSearchParams(location.search).get('k'); if (k === 'old') document.querySelector('.seg button[data-kind="old"]').click(); }
$('name').oninput = refresh; $('phone').oninput = refresh;
$('msg').oninput = () => { edited = true; refresh(); };
$('send').onclick = e => {
  if (normPhone($('phone').value) === null) { e.preventDefault(); $('phone').focus(); return; }
  const n = $('name').value.trim(), p = $('phone').value.trim();
  if (n || p) { // נכנס לרשימה כנשלח, כדי שיהיה תיעוד
    store.queue.unshift({ name: n, phone: p, sent: Date.now() }); save(); renderQueue();
  }
  setTimeout(() => { $('name').value = ''; $('phone').value = ''; edited = false; refresh(); }, 600);
};
$('copy').onclick = async () => { try { await navigator.clipboard.writeText($('msg').value); toast('ההודעה הועתקה'); } catch { $('msg').select(); document.execCommand('copy'); toast('ההודעה הועתקה'); } };
if (!navigator.share) { $('share').hidden = true; $('share').parentNode.style.gridTemplateColumns = '1fr'; }
$('share').onclick = () => navigator.share({ text: $('msg').value }).catch(() => {});

/* QR: נטען רק כשצריך */
let qrLib;
$('showQr').onclick = async () => {
  try {
    if (!qrLib) qrLib = await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'qrcode.min.js'; /* qrcode-generator 1.4.4 (MIT), עותק מקומי */ s.onload = () => ok(window.qrcode); s.onerror = no; document.head.appendChild(s); });
    const q = qrLib(0, 'M'); q.addData(CFG.link + '?src=qr'); q.make();
    $('qrCode').innerHTML = q.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
    $('qr').hidden = false; $('qrClose').focus();
  } catch { toast('אין חיבור לאינטרנט, נסו שוב'); }
};
$('qrClose').onclick = () => { $('qr').hidden = true; $('showQr').focus(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('qr').hidden) $('qrClose').click(); });

/* רשימת לקוחות */
const PH = /(\+?972|0)[\d\s\-]{8,13}\d/;
$('addBulk').onclick = () => {
  let added = 0, bad = [];
  $('bulk').value.split(/\n+/).map(l => l.trim()).filter(Boolean).forEach(line => {
    const m = line.match(PH);
    const phone = m ? m[0].trim() : '';
    const name = (m ? line.replace(m[0], '') : line).replace(/[,;\t|:\-–]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!phone || !normPhone(phone)) { bad.push(line); return; }
    if (store.queue.some(x => normPhone(x.phone) === normPhone(phone))) return;
    store.queue.push({ name, phone, sent: 0 }); added++;
  });
  save(); renderQueue();
  $('bulk').value = bad.join('\n');
  toast(added ? (added === 1 ? 'נוסף לקוח אחד' : `נוספו ${added} לקוחות`) + (bad.length ? (bad.length === 1 ? ', שורה אחת בלי טלפון תקין' : `, ${bad.length} שורות בלי טלפון תקין`) : '') : (bad.length ? 'לא מצאתי טלפון תקין בשורות' : 'כבר ברשימה'));
  if (!bad.length) $('addBox').open = false;
};
function renderQueue(){
  const ul = $('queue'); ul.innerHTML = '';
  // מי שלא נשלח למעלה
  const items = store.queue.map((x, i) => ({ ...x, i })).sort((a, b) => (!!a.sent - !!b.sent) || (b.sent - a.sent));
  items.forEach(x => {
    const li = document.createElement('li'); if (x.sent) li.className = 'done';
    const who = document.createElement('div'); who.className = 'who';
    const nm = document.createElement('span'); nm.textContent = x.name || 'בלי שם';
    const sm = document.createElement('small'); sm.textContent = x.phone + (x.sent ? '  ·  נשלח ' + new Date(x.sent).toLocaleDateString('he-IL') : '');
    who.append(nm, sm);
    const b = document.createElement('button'); b.type = 'button';
    b.textContent = x.sent ? 'שוב' : 'שליחה';
    b.onclick = () => {
      const p = normPhone(x.phone);
      if (!p) return;
      window.open(waUrl(p, compose(x.name, 'old')), '_blank', 'noopener,noreferrer');
      store.queue[x.i].sent = Date.now(); save(); renderQueue();
    };
    const del = document.createElement('button'); del.type = 'button'; del.className = 'x'; del.textContent = '✕'; del.setAttribute('aria-label', 'הסרה של ' + (x.name || x.phone));
    del.onclick = () => { store.queue.splice(x.i, 1); save(); renderQueue(); };
    li.append(who, b, del); ul.append(li);
  });
  $('qEmpty').hidden = store.queue.length > 0;
}
refresh(); renderQueue();
