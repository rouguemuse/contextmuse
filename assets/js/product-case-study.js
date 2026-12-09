'use strict';
document.querySelectorAll('[data-compare]').forEach(compare=>{
  const control=compare.querySelector('input[type=range]');
  if(!control)return;
  const sync=()=>compare.style.setProperty('--split',control.valueAsNumber+'%');
  control.addEventListener('input',sync);
  sync();
});
