const photo=document.getElementById('photo');
photo.addEventListener('click',()=>{
  const back=photo.getAttribute('aria-pressed')!=='true';
  photo.setAttribute('aria-pressed',String(back));
  const label=back?'See the photograph':'Turn the photograph over';
  document.getElementById('label').textContent=label;
  photo.setAttribute('aria-label',label);
  document.getElementById('clue').textContent=back?'“Ruth & me, outside York, July ’48.” · Fictional example':'Fictional example · AI-generated photograph';
});
