(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const surface = '.asset-card, .tile, .launch, #zoom, .plan';
  let active, frame, x, y;
  function clear(){
    cancelAnimationFrame(frame);
    frame = 0;
    if(active){
      active.removeAttribute('data-lit');
      for(const name of ['--lx','--ly','--rx','--ry']) active.style.removeProperty(name);
      active = null;
    }
  }
  function illuminate(){
    frame = 0;
    if(!active || !active.isConnected || motion.matches) return clear();
    const box = active.getBoundingClientRect();
    if(!box.width || !box.height) return;
    const horizontal = Math.min(1, Math.max(0,(x-box.left)/box.width));
    const vertical = Math.min(1, Math.max(0,(y-box.top)/box.height));
    active.style.setProperty('--lx',horizontal*100+'%');
    active.style.setProperty('--ly',vertical*100+'%');
    active.style.setProperty('--rx',(0.5-vertical)*3+'deg');
    active.style.setProperty('--ry',(horizontal-0.5)*3+'deg');
    if(!active.hasAttribute('data-lit')) active.setAttribute('data-lit','');
  }
  document.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch'||motion.matches||e.buttons) return clear();
    const item=e.target.closest(surface);
    if(item!==active) clear();
    if(!item) return;
    active=item; x=e.clientX; y=e.clientY;
    if(!active.hasAttribute("data-lit")) illuminate();
    else if(!frame) frame=requestAnimationFrame(illuminate);
  },{passive:true});
  document.addEventListener('pointerout',e=>{
    if(active && (!(e.relatedTarget instanceof Node) || !active.contains(e.relatedTarget))) clear();
  });
  window.addEventListener('blur',clear);
  document.addEventListener('scroll',clear,true);
  document.addEventListener('pointercancel',clear);
})();
