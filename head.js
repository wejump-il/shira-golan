/* Runs in <head> before the page paints. */
(()=>{
/* old links (#p/<id>, sent to clients and by the WhatsApp bot) open the project page */
const m=location.hash.match(/^#p\/([\w-]+)$/);
if(m){location.replace('project.html?id='+m[1]+(location.search?'&'+location.search.slice(1):''));return}
/* language: ?lang= > saved choice > browser languages (Hebrew if listed) */
const q=new URLSearchParams(location.search).get('lang');let l=q==='en'||q==='he'?q:null;
try{l=l||localStorage.getItem('lang')}catch(e){}
l=l==='en'||l==='he'?l:((navigator.languages||[navigator.language]).some(x=>/^(he|iw)\b/i.test(x||''))?'he':'en');
window.__lang=l;document.documentElement.lang=l;document.documentElement.dir=l==='en'?'ltr':'rtl';
})();
