/* Google link: the official short review link from the Business Profile ("Ask for reviews") once Shira has claimed it.
   Until then, the listing on Google Maps, where "Write a review" is one tap away. */
const REVIEW_URL='';
const MAPS_URL='https://www.google.com/maps?cid=7357716184930834971'; // הפרופיל המנוהל בבית שמש (לא הכרטיס הכפול בקרית משה)
document.getElementById('go').href=REVIEW_URL||MAPS_URL;
/* English when ?lang=en or the browser has no Hebrew */
const q=new URLSearchParams(location.search).get('lang');
const en=q?q==='en':!(navigator.languages||[navigator.language]).some(x=>/^(he|iw)\b/i.test(x||''));
if(en){const h=document.documentElement;h.lang='en';h.dir='ltr';document.title='A review for Shira Golan';
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=el.dataset.en);
  document.querySelectorAll('[data-en-alt]').forEach(el=>el.alt=el.dataset.enAlt);
  document.querySelectorAll('[data-en-label]').forEach(el=>el.setAttribute('aria-label',el.dataset.enLabel));
  document.getElementById('ar').textContent='→'}
