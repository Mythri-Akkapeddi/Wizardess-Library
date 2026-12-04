import { tour, secret } from '../data/archie-copy.js';
const figure = document.querySelector('[data-archie-figure]');
const layer = document.querySelector('[data-archie-layer]');
const panel = document.querySelector('#archie-panel');
const intro = document.querySelector('.intro-dialog');
const reader = document.querySelector('.reader-dialog');
const search = document.querySelector('.library-search');
const tools = document.querySelector('.library-tools');
const tourDialog = document.querySelector('.archie-tour');
const keyHidden='wizardess-rexy-hidden', keySeen='wizardess-rexy-tour-seen', keyPosition='wizardess-rexy-position';
const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key,value) => { try { localStorage.setItem(key,value); } catch { /* optional */ } };
if (figure && layer && panel) {
  document.documentElement.classList.add('archie-ready');
  const menu=panel.querySelector('[data-archie-menu]'), message=panel.querySelector('[data-archie-message]');
  const title=panel.querySelector('#archie-title'), text=panel.querySelector('[data-archie-text]');
  const next=panel.querySelector('[data-archie-next]'), back=panel.querySelector('[data-archie-back]');
  const topics=panel.querySelector('[data-archie-topics]');
  let step=0, guided=false, wasDragged=false, pointer=null, xy={x:75,y:75};
  try { const saved=JSON.parse(read(keyPosition)||'null'); if(Number.isFinite(saved?.x)&&Number.isFinite(saved?.y)) xy=saved; } catch { /* ignore invalid saved data */ }
  function position() { const r=layer.parentElement.getBoundingClientRect(); const maxX=r.width ? Math.max(0,100-layer.offsetWidth/r.width*100) : 85; const maxY=r.height ? Math.max(0,100-layer.offsetHeight/r.height*100) : 85; xy.x=Math.max(0,Math.min(maxX,xy.x)); xy.y=Math.max(0,Math.min(maxY,xy.y)); layer.style.left=`${xy.x}%`; layer.style.top=`${xy.y}%`; }
  function savePosition(){write(keyPosition,JSON.stringify(xy));}
  position();
  window.addEventListener('resize', position);
  function hidden(value){ layer.hidden=value; write(keyHidden,value?'1':'0'); }
  layer.hidden=read(keyHidden)==='1';
  function closePanel({focus=true}={}) {panel.hidden=true;figure.setAttribute('aria-expanded','false');if(focus && !layer.hidden)figure.focus();}
  function openPanel(nearFigure=false){hidden(false);panel.hidden=false;figure.setAttribute('aria-expanded','true');panel.style.removeProperty('left');panel.style.removeProperty('top');if(nearFigure){const r=figure.getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;panel.style.left=`${Math.max(16,Math.min(window.innerWidth-w-16,r.left+r.width/2-w/2))}px`;panel.style.top=`${Math.max(16,Math.min(window.innerHeight-h-16,r.top-h-10))}px`;}panel.querySelector('[data-archie-close]').focus();}
  function showMenu(){guided=false;menu.hidden=false;message.hidden=true;title.textContent='Archie’s guide';}
  function showEntry(entry, isGuided=false){guided=isGuided;menu.hidden=true;message.hidden=false;title.textContent=entry.title;text.textContent=entry.text;next.hidden=!guided;back.hidden=guided;next.textContent=step===tour.length-1?'Finish':'Continue';}
  const items=[{label:'Meet Archie',entry:tour[0]},{label:'A little more about me',entry:secret},{label:'The library',entry:tour[1]},{label:'Reading a book',entry:tour[2]},{label:'Finding your way',entry:tour[3]},{label:'Candlelight & search',entry:tour[4]}];
  // The farewell belongs to the tour, not the topic menu.
  items.forEach(({label,entry})=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>showEntry(entry));topics.append(b);});
  panel.querySelector('[data-archie-close]').addEventListener('click',()=>closePanel());
  panel.querySelector('[data-archie-back]').addEventListener('click',showMenu);
  panel.querySelector('[data-archie-tour]').addEventListener('click',()=>{closePanel({focus:false});startTour();});
  next.addEventListener('click',()=>{if(step===tour.length-1){closePanel();return;}step++;showEntry(tour[step],true);});
  panel.querySelector('[data-archie-hide]').addEventListener('click',()=>{hidden(true);closePanel({focus:false});document.querySelector('[data-archie-open]')?.focus();});
  document.querySelectorAll('[data-archie-open]').forEach(b=>b.addEventListener('click',()=>{openPanel();showMenu();}));
  figure.addEventListener('click',()=>{if(wasDragged){wasDragged=false;return;}openPanel(true);showMenu();});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closePanel();}});
  panel.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('click',()=>{const d=b.dataset.move;if(d==='reset')xy={x:75,y:75};if(d==='left')xy.x-=3;if(d==='right')xy.x+=3;if(d==='up')xy.y-=3;if(d==='down')xy.y+=3;position();savePosition();}));
  figure.addEventListener('pointerdown',e=>{if(e.button!==0)return;pointer={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:xy.x,y:xy.y};wasDragged=false;figure.setPointerCapture(e.pointerId);});
  figure.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.startX,dy=e.clientY-pointer.startY;if(Math.hypot(dx,dy)>5)wasDragged=true;if(wasDragged){const rect=layer.parentElement.getBoundingClientRect();if(rect.width&&rect.height){xy.x=pointer.x+dx/rect.width*100;xy.y=pointer.y+dy/rect.height*100;position();}}});
  function finish(e){if(!pointer||pointer.id!==e.pointerId)return; if(e.type==='pointercancel'){xy={x:pointer.x,y:pointer.y};position();wasDragged=false;}else if(wasDragged){position();savePosition();} pointer=null;}
  figure.addEventListener('pointerup',finish);figure.addEventListener('pointercancel',finish);
  // The browser's default image drag can otherwise take over the pointer and undo a drop.
  figure.addEventListener('dragstart',e=>e.preventDefault());
  let autoTourStarted=false;
  function renderTour(){const entry=tour[step];tourDialog.querySelector('#archie-tour-title').textContent=entry.title;tourDialog.querySelector('#archie-tour-text').textContent=entry.text;tourDialog.querySelector('[data-tour-position]').textContent=`${step+1} of ${tour.length}`;tourDialog.querySelector('[data-tour-next]').textContent=step===tour.length-1?'Finish':'Continue';}
  function startTour(){if(!tourDialog||tourDialog.open)return;step=0;renderTour();tourDialog.showModal();tourDialog.querySelector('[data-tour-close]').focus();}
  if(tourDialog){
    tourDialog.querySelector('[data-tour-close]').addEventListener('click',()=>tourDialog.close());
    tourDialog.querySelector('[data-tour-next]').addEventListener('click',()=>{if(step===tour.length-1)tourDialog.close();else{step++;renderTour();}});
    tourDialog.addEventListener('click',e=>{if(e.target===tourDialog)tourDialog.close();});
    tourDialog.addEventListener('close',()=>{if(!layer.hidden)figure.focus();});
  }
  intro?.addEventListener('close',()=>{setTimeout(()=>{if(!autoTourStarted&&read(keyHidden)!=='1'&&!reader?.open&&!search?.open){autoTourStarted=true;startTour();}},0);});
}
if (search) {
  let opener=null, data=null, timer=0, sequence=0;
  const input=search.querySelector('input'), status=search.querySelector('[data-search-status]'), results=search.querySelector('[data-search-results]'), tagList=search.querySelector('[data-tag-suggestions]'), tagContainer=search.querySelector('[data-tag-container]');
  async function run(){
    const query=input.value.trim().toLowerCase(); const id=++sequence; results.replaceChildren(); tagList.replaceChildren(); tagContainer.hidden=true;
    if(!query){status.textContent='Enter a word to search.';return;}
    try {if(!data){status.textContent='Loading search…';const r=await fetch('/search-index.json');if(!r.ok)throw Error('unavailable');data=await r.json();}if(id!==sequence)return;
      const tags=[...new Map(data.flatMap(item=>item.tags||[]).filter(tag=>tag.toLowerCase().includes(query)).map(tag=>[tag.toLowerCase(),tag])).values()].sort((a,b)=>a.localeCompare(b)).slice(0,6);
      tags.forEach(tag=>{const li=document.createElement('li'),button=document.createElement('button');button.type='button';button.textContent=tag;button.addEventListener('click',()=>{input.value=tag;run();input.focus();});li.append(button);tagList.append(li);});tagContainer.hidden=!tags.length;
      const words=query.split(/\s+/);const matches=data.filter(item=>words.every(word=>`${item.title} ${item.description} ${item.text} ${(item.tags||[]).join(' ')}`.toLowerCase().includes(word))).slice(0,20);
      status.textContent=matches.length?`${matches.length} result${matches.length===1?'':'s'}.`:'No matches. Try another word or browse the index.';
      matches.forEach(item=>{const li=document.createElement('li'),a=document.createElement('a'),p=document.createElement('p');a.href=item.url;a.textContent=item.title;p.textContent=item.description;li.append(a,p);results.append(li);});
    }catch{if(id===sequence)status.textContent='Search is unavailable. Please browse the section index.';}
  }
  document.querySelectorAll('[data-search-open]').forEach(b=>b.addEventListener('click',()=>{opener=b;if(!search.open)search.showModal();input.focus();}));
  search.querySelector('[data-search-close]').addEventListener('click',()=>search.close());
  search.addEventListener('click',e=>{if(e.target===search)search.close();});
  search.addEventListener('close',()=>{if(opener?.isConnected)opener.focus();});
  results.addEventListener('click',e=>{if(e.target.closest('a')){opener=null;search.close();}},true);
  input.addEventListener('input',()=>{clearTimeout(timer);timer=setTimeout(run,150);});
}

// Edge controls call the reader's existing, accessible page-turn buttons.
if(reader){const body=reader.querySelector('.book-spread'),prev=reader.querySelector('[data-prev]'),next=reader.querySelector('[data-next]');
  if(body&&prev&&next){for(const [name,control] of [['previous',prev],['next',next]]){const b=document.createElement('button');b.type='button';b.className=`book-edge book-edge--${name}`;b.setAttribute('aria-label',`${name==='previous'?'Previous':'Next'} pages`);b.textContent=name==='previous'?'‹':'›';b.addEventListener('click',()=>control.click());body.append(b);const sync=()=>{b.disabled=control.disabled;};new MutationObserver(sync).observe(control,{attributes:true,attributeFilter:['disabled']});sync();}}
}
