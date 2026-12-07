// Couleurs, typographies et animations ajoutées par le studio. Aucun serveur requis.
(() => {
  function applyTheme(settings = {}) {
    const root = document.documentElement;
    for (const key of ['accent','ink','bg','paper','muted','display','mono','body']) {
      if (settings[key]) root.style.setProperty('--'+key,settings[key]);
      else root.style.removeProperty('--'+key);
    }
    root.style.setProperty('--studio-grain', (settings.grain ?? 4.5)/100);
    root.style.setProperty('--studio-gap', (settings.gap ?? 28)+'px');
    root.style.setProperty('--studio-cols', settings.columns ?? 3);
    root.classList.toggle('no-cursor',settings.cursor===false);
    root.classList.toggle('no-intro',settings.intro===false);
    root.classList.toggle('no-progress',settings.progress===false);
    const meta=document.querySelector('meta[name="theme-color"]');
    if(meta && settings.bg)meta.content=settings.bg;
  }
  window.tdkTheme = applyTheme;
  applyTheme(window.CMS?.settings);
  const prefers = matchMedia('(prefers-reduced-motion: reduce)');
  const active = new WeakMap();
  function play(node) {
    if (!node || prefers.matches || document.documentElement.classList.contains('motion-off')) return;
    const d = node.dataset;
    const a = (Number(d.strength)||50)/50;
    const frames = {
      fade:[{opacity:0},{opacity:1}],
      rise:[{opacity:0,translate:'0 '+(a*52)+'px'},{opacity:1,translate:'0 0'}],
      shutter:[{clipPath:'inset(49.9% 0)'},{clipPath:'inset(0 0)'}],
      wipe:[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],
      focus:[{opacity:0,filter:'blur('+14*a+'px)',scale:1+a*.025},{opacity:1,filter:'blur(0)',scale:1}],
      dolly:[{opacity:.3,scale:1+a*.12},{opacity:1,scale:1}],
      flash:[{filter:'brightness('+(1+3*a)+') contrast(.4)'},{filter:'brightness(1) contrast(1)'}],
      slide:[{opacity:0,translate:(-84*a)+'px 0'},{opacity:1,translate:'0 0'}],
      iris:[{clipPath:'circle(0% at 50% 50%)'},{clipPath:'circle(75% at 50% 50%)'}],
      film:[{opacity:0,translate:'0 -'+30*a+'px'},{opacity:.7,translate:'0 4px',offset:.22},{opacity:.4,translate:'0 -2px',offset:.28},{opacity:1,translate:'0 0'}]
    };
    active.get(node)?.cancel();
    if(!frames[d.fx])return;
    const target=node.querySelector(':scope>.hero-layout')||node;
    active.set(node,target.animate(frames[d.fx],{
      duration:Number(d.time)||950,delay:Number(d.delay)||0,
      easing:({soft:'cubic-bezier(.22,1,.36,1)',linear:'linear',both:'ease-in-out',snap:'cubic-bezier(.87,0,.13,1)'})[d.ease]||'cubic-bezier(.22,1,.36,1)',
      fill:'backwards'
    }));
  }
  window.tdkPlay=play;
  if (!window.TDK_EDIT && 'IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries) if(e.isIntersecting) {
        play(e.target);
        if(e.target.dataset.repeat!=='true')observer.unobserve(e.target);
      }
    },{threshold:0,rootMargin:'0px 0px -4% 0px'});
    document.querySelectorAll('[data-fx]').forEach(n=>observer.observe(n));
  }
  if(window.TDK_EDIT) return;
  for (const n of document.querySelectorAll('[data-tilt="true"]')){
    n.addEventListener('pointermove',e=>{
      if(prefers.matches || e.pointerType==='touch' || document.documentElement.classList.contains('motion-off'))return;
      const r=n.getBoundingClientRect();
      n.style.transform='perspective(1300px) rotateX('+((.5-(e.clientY-r.top)/r.height)*7)+'deg) rotateY('+(((e.clientX-r.left)/r.width-.5)*7)+'deg)';
    });
    n.addEventListener('pointerleave',()=>n.style.removeProperty('transform'));
  }
})();
