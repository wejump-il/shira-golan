/* film: wide or tall cut by screen shape; reduced motion keeps only the poster */
(()=>{const v=document.getElementById('hv'),n=matchMedia('(max-aspect-ratio:4/5)').matches?'video/hero-tall':'video/hero-wide';
  v.poster=n+'.jpg';if(matchMedia('(prefers-reduced-motion:reduce)').matches){v.closest('.vhero').classList.add('off');return}
  v.src=n+'.mp4';v.preload='auto';v.play().catch(()=>{})})();
const S=window.SITE;

const car=document.getElementById('car');let P=[];
function render(){
  car.innerHTML=P.map((p,i)=>`<li><a class="card" href="${S.purl(p)}"><div class="ph"><img src="${S.esc(S.sm(p.img[0]))}" alt="" loading="${i<2?'eager':'lazy'}" decoding="async" sizes="(max-width:700px) 78vw, 27vw"></div><div><h3>${S.esc(S.tt(p))}</h3><small>${S.esc(S.mm(p))}</small></div></a></li>`).join('');
  bar();
}
S.projects().then(r=>{P=r;render()});
S.onLang(render);

/* arrows and the thin progress line. "forward" is leftwards in Hebrew. */
const fwd=()=>S.en()?1:-1,cbar=document.getElementById('cbar'),prev=document.getElementById('cPrev'),next=document.getElementById('cNext');
function bar(){const max=car.scrollWidth-car.clientWidth,pos=Math.abs(car.scrollLeft),f=max>0?pos/max:0,w=max>0?car.clientWidth/car.scrollWidth:1;
  cbar.style.width=(w*100)+'%';cbar.style.transform=`translateX(${(S.en()?1:-1)*f*(1/w-1)*100}%)`;
  prev.disabled=pos<4;next.disabled=pos>max-4;}
car.addEventListener('scroll',bar,{passive:true});addEventListener('resize',bar);
const step=()=>{const li=car.querySelector('li');return li?li.getBoundingClientRect().width+parseFloat(getComputedStyle(car).columnGap||0):300};
prev.onclick=()=>car.scrollBy({left:-step()*fwd(),behavior:S.calm?'auto':'smooth'});
next.onclick=()=>car.scrollBy({left:step()*fwd(),behavior:S.calm?'auto':'smooth'});

/* film: pause button, stops when scrolled away or the tab is hidden */
const hv=document.getElementById('hv'),hvPs=document.getElementById('hvPs'),hvBox=document.getElementById('vhero');
let hvStop=false,hvIn=true;
const hvRun=()=>{if(S.calm)return;(!hvStop&&hvIn&&!document.hidden)?hv.play().catch(()=>{}):hv.pause()};
const psLabel=()=>{const e=S.en();hvPs.textContent=e?(hvStop?'Play':'Pause'):(hvStop?'הפעלה':'עצירה');hvPs.setAttribute('aria-label',e?(hvStop?'Play the film':'Pause the film'):(hvStop?'הפעלת הסרטון':'עצירת הסרטון'))};
hvPs.onclick=()=>{hvStop=!hvStop;psLabel();hvRun()};psLabel();
document.addEventListener('visibilitychange',hvRun);
new IntersectionObserver(([e])=>{hvIn=e.isIntersecting;hvRun()},{threshold:.05}).observe(hvBox);
S.onLang(psLabel);
