// Rendu du portfolio. Les fiches, légendes et plans sont définis dans cms-data.js.
function photoURL(name = '') {
  return /\.(webp|png|jpe?g|gif|avif|svg)(?:[?#].*)?$/i.test(name) ? name : name + '.webp';
}
(() => {
  const $ = s => document.querySelector(s);
  const number = n => String(n).padStart(2, '0');
  const arrow = '<svg class="da-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
  function el(tag, cls, str) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (str != null) node.textContent = str;
    return node;
  }
  function image(url, alt = '') {
    const img = el('img');
    img.src = photoURL(url); img.alt = alt; img.loading = 'lazy';
    return img;
  }
  const sections = [...document.querySelectorAll('main>section[id]:not([hidden])')];
  const navigation = window.tdkNavigation = sections.map(s => CMS.scenes.find(x => x.id === s.id)).filter(Boolean);
  $('.menu-toggle').hidden = !navigation.length;
  $('.explorer-small').textContent = '01—' + number(navigation.length);
  $('.chapter-rail').replaceChildren();
  $('.scene-filmstrip').replaceChildren();
  navigation.forEach((scene, i) => {
    const rail = el('a');
    rail.href = '#' + scene.id; rail.dataset.rail = scene.id;
    rail.setAttribute('aria-label', scene.label || scene.title);
    rail.append(el('span','rail-name',scene.label || scene.title), el('span','rail-tick'));
    $('.chapter-rail').append(rail);
    const button = el('button');
    button.dataset.scene = i;
    button.setAttribute('aria-label','Chapitre ' + (i+1) + ' · ' + scene.title);
    button.append(image(scene.photo), el('span','mono',number(i+1)));
    $('.scene-filmstrip').append(button);
  });

  const wall = $('.photo-wall'), filters = $('.filters');
  const total = CMS.projects.reduce((n, p) => n + p.photos.length, 0);
  wall.replaceChildren(); filters.replaceChildren();
  const all = el('button', '', (CMS.settings?.all || 'TOUT') + ' ');
  all.append(el('sup','',total)); all.dataset.filter = 'all'; all.setAttribute('aria-pressed','true'); filters.append(all);
  const categories = new Set(); let count = 0;
  CMS.projects.forEach((p,i) => {
    if (!categories.has(p.category)) {
      const filter = el('button','',(p.filter || p.category).toUpperCase());
      filter.dataset.filter = p.category; filter.setAttribute('aria-pressed','false'); filters.append(filter);
      categories.add(p.category);
    }
    p.photos.forEach((src,j) => {
      const tile = el('article','project photo-tile reveal portrait');
      tile.dataset.category = p.category;
      const btn = el('button','project-open');
      Object.assign(btn.dataset,{project:i,photo:j,cursor:'AGRANDIR ↗'});
      btn.setAttribute('aria-label','Voir ' + p.place + ', photo ' + (j+1));
      const visual = el('div','project-visual'), plus = el('span','tile-plus');
      plus.innerHTML = arrow;
      visual.append(image(src,p.alts?.[j] || p.alt),el('span','tile-number mono',number(++count)+' / '+total),plus);
      const caption = el('div','project-caption mono');
      caption.append(el('span','',p.place),el('span','',p.year ? '© '+p.year : ''));
      btn.append(visual,caption); tile.append(btn); wall.append(tile);
    });
  });
  $('.filter-count').textContent = number(total)+' PHOTOGRAPHIES / VUE LIBRE';
  const playlist = $('.playlist'); playlist.replaceChildren();
  CMS.reels.forEach((r,i) => {
    const b = el('button'), title = el('span','',r.title), play = el('span','playlist-play');
    b.dataset.screen = i;
    b.setAttribute('aria-label', 'Film ' + (i+1) + ' · ' + r.title);
    title.append(el('small','', r.owner ? '@'+r.owner : ''));
    play.innerHTML = arrow;
    b.append(el('span','mono',number(i+1)),title, play); playlist.append(b);
  });
  window.tdkFilm = function(i) {
    const r = CMS.reels[i], player = $('.screen-player'), original = $('.screen-original');
    player.replaceChildren();
    if (!r) {
      $('.screen-number').textContent=''; $('.screen-owner').textContent='';
      original.hidden=true; return;
    }
    playlist.querySelectorAll('button').forEach((b,j) => b.setAttribute('aria-pressed', String(i === j)));
    $('.screen-number').textContent = 'PLAN '+number(i+1)+' / '+number(CMS.reels.length);
    $('.screen-owner').textContent = r.owner ? 'PUBLICATION : @'+r.owner : r.title;
    let url = '', link = '', label = '', id = encodeURIComponent(r.id || '');
    switch(r.kind) {
      case 'youtube': url='https://www.youtube-nocookie.com/embed/'+id; link='https://youtu.be/'+id; label='YOUTUBE'; break;
      case 'vimeo': url='https://player.vimeo.com/video/'+id; link='https://vimeo.com/'+id; label='VIMEO'; break;
      case 'local': url=link=r.id; label='VIDÉO'; break;
      default: link='https://www.instagram.com/reel/'+id+'/'; url=link+'embed/'; label='INSTAGRAM';
    }
    original.hidden=false; original.href=link; original.innerHTML='ORIGINAL '+label+' '+arrow;
    if (r.kind === 'local') {
      const v=el('video'); v.src=url; v.controls=true; v.playsInline=true; v.preload='metadata'; player.append(v);
    } else if (window.TDK_EDIT) {
      const card=el('div','tdk-film-card');
      card.append(el('span','mono',label+' / '+number(i+1)),el('strong','',r.title),el('p','','Lecture en mode Aperçu'));
      player.append(card);
    } else {
      const frame=el('iframe');
      frame.src=url; frame.title=r.title+' — '+r.owner; frame.loading='lazy';
      frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture'; frame.referrerPolicy='strict-origin-when-cross-origin';
      player.append(frame);
    }
  };
  window.tdkFilm(0);
  function rich(str) {
    const e=el('div','',str);
    return e.innerHTML.replace(/\n/g,'<br>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
  }
  const notes=window.tdkNotes=CMS.notes.map(n=>({...n,title:rich(n.title),description:rich(n.description)}));
  $('.field-images').replaceChildren(); $('.field-steps').replaceChildren();
  notes.forEach((n,i)=>{
    const img=image(n.photo); img.className='field-image'+(i?'':' active'); $('.field-images').append(img);
    const b=el('button');b.dataset.step=i; b.setAttribute('aria-pressed',String(i===0));
    b.append(el('span','',number(i+1)),' '+n.label); $('.field-steps').append(b);
  });
  $('.field-title').innerHTML=notes[0]?.title || '';
  $('.field-description').innerHTML=notes[0]?.description || '';
  $('.field-number').textContent=notes.length?'NOTE 01 / '+number(notes.length):'';
})();
