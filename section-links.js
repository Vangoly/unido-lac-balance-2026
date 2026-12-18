/* Additive section deep links; existing app.js remains untouched. */
(()=>{
 'use strict';
 const extraIds=new Set(['cooperacion-regional','hitos-conferencia','linkedin','contacto','vision-regional','caricom-japon']);
 const accordions=[...document.querySelectorAll('details.country[id], details.regional-details[id]')];
 const readHash=()=>{try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}};
 const writeHash=id=>{if(readHash()!==id)history.replaceState(history.state,'','#'+encodeURIComponent(id));};
 // Native summary activation works for mouse, touch and keyboard. Update only on a user's action, not programmatic toggles.
 accordions.forEach(d=>{
  const summary=d.querySelector('summary'); if(!summary)return;
  summary.addEventListener('click',()=>{
   const wasOpen=d.open;
   requestAnimationFrame(()=>{
    if(d.open&&!wasOpen)writeHash(d.id);
    else if(!d.open&&wasOpen&&(readHash()===d.id||d.contains(document.getElementById(readHash())))){
     const parent=d.closest('section[id]'); if(parent)writeHash(parent.id);
    }
   });
  });
 });
 function openExtra(){
  const id=readHash(); if(!extraIds.has(id))return;
  const target=document.getElementById(id); if(!target)return;
  if(target.matches('details'))target.open=true;
  for(let p=target.parentElement;p;p=p.parentElement){if(p.matches('details'))p.open=true;}
  requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'auto'}));
 }
 window.addEventListener('hashchange',openExtra);
 // Handle back/forward and initial shared links after the existing deferred script.
 window.addEventListener('popstate',openExtra);
 openExtra();
})();
