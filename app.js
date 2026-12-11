const countries=[...document.querySelectorAll('.country')];const links=[...document.querySelectorAll('[data-country]')];const search=document.querySelector('#search');const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();function filter(){let n=0;countries.forEach(d=>{const match=norm(d.querySelector('.country-name').textContent).includes(norm(search.value));d.hidden=!match;if(match)n++;});links.forEach(a=>a.hidden=document.getElementById(a.dataset.country).hidden);document.querySelector('#result').textContent=n+' '+(n===1?'país':'países');document.querySelector('#empty').hidden=n!==0;}search.addEventListener('input',filter);document.querySelector('#collapse').addEventListener('click',()=>{countries.forEach(d=>d.open=false);links.forEach(a=>a.classList.remove('active'));});function openCountry(id){const d=document.getElementById(id);if(!d||!d.classList.contains('country'))return;search.value='';filter();d.open=true;links.forEach(a=>a.classList.toggle('active',a.dataset.country===id));d.scrollIntoView({block:'start'});}links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();history.replaceState(null,'','#'+a.dataset.country);openCountry(a.dataset.country);}));countries.forEach(d=>d.addEventListener('toggle',()=>{const a=links.find(a=>a.dataset.country===d.id);if(a)a.classList.toggle('active',d.open);}));window.addEventListener('hashchange',()=>openCountry(location.hash.slice(1)));if(location.hash)openCountry(location.hash.slice(1));
// V1.9.20: deterministic disclosure based on article prose, not link labels or interview cards.
(()=>{
 const words=s=>(s.trim().match(/\S+/gu)||[]).length;
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('es',{granularity:'sentence'}):null;
 document.querySelectorAll('.country .editorial-card,.regional-story-grid .editorial-card').forEach((a,i)=>{
  const body=a.querySelector('.article-complete');if(!body)return;
  const blocks=[...body.children].filter(p=>p.matches('p:not(.links)')&&!p.querySelector('a'));
  const total=blocks.reduce((n,p)=>n+words(p.textContent),0);
  if(total<=100||a.dataset.disclosure==='never')return;
  let candidates=[],sum=0;
  blocks.forEach((p,j)=>{
   const text=p.textContent;
   if(!p.children.length){
    const segments=segmenter?[...segmenter.segment(text)].map(s=>s.index+s.segment.length):[...text.matchAll(/[.!?…]+(?:[»”"')]+)?(?=\s|$)/gu)].map(m=>m.index+m[0].length);
    segments.forEach(offset=>{if(text.slice(offset).trim())candidates.push({j,offset,count:sum+words(text.slice(0,offset)),paragraph:false});});
   }
   sum+=words(text);if(j<blocks.length-1)candidates.push({j,count:sum,paragraph:true});
  });
  const eligible=candidates.filter(c=>c.count>0&&total-c.count>=1);
  const preferred=eligible.filter(c=>c.count>=65&&c.count<=95&&total-c.count>=25);
  const best=(preferred.length?preferred:eligible).sort((x,y)=>Math.abs(x.count-80)-Math.abs(y.count-80)||Number(y.paragraph)-Number(x.paragraph)||x.count-y.count)[0];
  if(!best)return; // Never cut a sentence solely to satisfy the target.
  const rest=document.createElement('div');rest.className='article-continuation';rest.id='article-text-'+i;rest.hidden=true;
  const anchor=blocks[best.j];
  if(!best.paragraph){const text=anchor.textContent,tail=document.createElement('p');anchor.textContent=text.slice(0,best.offset);tail.textContent=text.slice(best.offset);rest.append(tail);anchor.dataset.splitParagraph='true';}
  anchor.after(rest);blocks.slice(best.j+1).forEach(p=>rest.append(p));
  const b=document.createElement('button');b.type='button';b.className='read-toggle';b.textContent='Seguir leyendo';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls',rest.id);const title=a.querySelector('h3');if(title)b.setAttribute('aria-label','Seguir leyendo: '+title.textContent.trim());rest.after(b);
  b.addEventListener('click',()=>{const open=rest.hidden;rest.hidden=!open;b.setAttribute('aria-expanded',String(open));b.textContent=open?'Mostrar menos':'Seguir leyendo';if(title)b.setAttribute('aria-label',b.textContent+': '+title.textContent.trim());});
 });
})();
const header=document.querySelector('.top');function headerOffset(){document.documentElement.style.setProperty('--header-offset',(header.getBoundingClientRect().height+16)+'px')}headerOffset();if('ResizeObserver' in window)new ResizeObserver(headerOffset).observe(header);

(()=>{const gallery=document.querySelector('.hero-gallery');if(!gallery)return;const slides=[...gallery.querySelectorAll('.hero-slide')], captions=slides.map(s=>s.dataset.caption);const caption=document.querySelector('#hero-caption'),pause=document.querySelector('#hero-pause'),motion=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 901px)');const dots=[...gallery.querySelectorAll('[data-slide]')];const announcement=document.createElement("span");announcement.className="carousel-announcement";announcement.setAttribute("role","status");gallery.append(announcement);let current=0, stopped=motion.matches, hover=false, focus=false, timer;function render(n,manual=false){current=(n+slides.length)%slides.length;slides.forEach((s,i)=>{s.classList.toggle('is-active',i===current);s.setAttribute('aria-hidden',String(i!==current))});caption.textContent=captions[current];if(manual){announcement.textContent="Fotografía "+(current+1)+" de "+slides.length+": "+captions[current]}dots.forEach((d,i)=>d.setAttribute('aria-current',String(i===current)))}function schedule(){clearInterval(timer);if(!stopped&&!hover&&!focus&&wide.matches&&!document.hidden&&!motion.matches)timer=setInterval(()=>render(current+1),6500)}function state(){pause.textContent=stopped?'▶':'Ⅱ';pause.setAttribute('aria-label',stopped?'Reproducir fotografías':'Pausar fotografías');schedule()}dots.forEach(d=>d.addEventListener('click',()=>{render(Number(d.dataset.slide),true);schedule()}));pause.addEventListener('click',()=>{stopped=!stopped;state()});document.querySelector('#hero-prev').addEventListener('click',()=>{render(current-1,true);schedule()});document.querySelector('#hero-next').addEventListener('click',()=>{render(current+1,true);schedule()});gallery.addEventListener('mouseenter',()=>{hover=true;schedule()});gallery.addEventListener('mouseleave',()=>{hover=false;schedule()});gallery.addEventListener('focusin',()=>{focus=true;schedule()});gallery.addEventListener('focusout',e=>{if(!gallery.contains(e.relatedTarget)){focus=false;schedule()}});wide.addEventListener('change',schedule);motion.addEventListener('change',()=>{stopped=motion.matches;state()});document.addEventListener('visibilitychange',schedule);state()})();

// Accessible compact navigation
(()=>{const button=document.querySelector('.nav-menu'),nav=document.querySelector('#primary-nav');if(!button||!nav)return;const close=()=>{button.setAttribute('aria-expanded','false');nav.classList.remove('is-open')};button.addEventListener('click',()=>{const open=button.getAttribute('aria-expanded')!=='true';button.setAttribute('aria-expanded',String(open));nav.classList.toggle('is-open',open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&button.getAttribute('aria-expanded')==='true'){close();button.focus()}});matchMedia('(min-width:1281px)').addEventListener('change',close)})();
