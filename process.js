/* one stage open at a time (details[name] does it natively; this covers older browsers) and the photo follows it */
const ds=[...document.querySelectorAll('#steps details')],imgs=[...document.querySelectorAll('#stage img')],sn=document.getElementById('sn');
ds.forEach(d=>d.addEventListener('toggle',()=>{if(!d.open)return;
  ds.forEach(o=>{if(o!==d&&o.open)o.open=false});
  const y=d.getBoundingClientRect().top;if(matchMedia('(max-width:900px)').matches&&(y<90||y>innerHeight*.4))d.scrollIntoView({block:'start',behavior:window.SITE.calm?'auto':'smooth'});
  const i=+d.dataset.i;imgs.forEach((im,k)=>{if(k===i)im.loading='eager';im.classList.toggle('on',k===i)});sn.textContent=`0${i+1} / 06`;}));
