'use strict';
(() => {
  const key='cali-fit-appearance-v1';
  const valid=['light','dark','system'];
  let choice='light';
  try { const saved=localStorage.getItem(key); if(valid.includes(saved)) choice=saved; } catch {}
  const system=window.matchMedia('(prefers-color-scheme: dark)');
  function apply(){
    const dark=choice==='dark'||(choice==='system'&&system.matches);
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#16111a':'#fff7fa');
  }
  function set(value){
    if(!valid.includes(value))return;
    choice=value;
    try { localStorage.setItem(key,choice); } catch {}
    apply();
  }
  window.CaliAppearance={get:()=>choice,set};
  apply();
  if(system.addEventListener)system.addEventListener('change',()=>{if(choice==='system')apply()});
  else if(system.addListener)system.addListener(()=>{if(choice==='system')apply()});
  document.addEventListener('change',e=>{if(e.target.name==='appearance')set(e.target.value)});
})();
