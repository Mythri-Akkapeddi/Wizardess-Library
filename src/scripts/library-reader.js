import { indexPageSizes } from '../data/book-settings.js';
// existing static pages remain the source of truth and no-JS fallback.
document.documentElement.classList.add('js');
const dialog = document.querySelector('.reader-dialog');
const intro = document.querySelector('.intro-dialog');
const title = document.querySelector('#reader-title');
const left = document.querySelector('[data-page-left]');
const right = document.querySelector('[data-page-right]');
const contents = document.querySelector('[data-contents]');
const prev = document.querySelector('[data-prev]');
const next = document.querySelector('[data-next]');
const status = document.querySelector('[data-position]');
const details = document.querySelector('.contents-drawer');
const supported = /^\/(projects|research|experience|education|about|contact|skills|downloads|awards|certifications|research-interests|exploring|interests)(\/|$)/;
let spreads = [], spread = 0, opener = null, bookUrl = null, seq = 0, direct = false, entries = [];
const isHome = () => document.body.classList.contains('library-page');
const blank = () => document.createDocumentFragment();
const labelOf = (node) => node.textContent.trim().replace(/\s+/g, ' ');
function button(text, handler, className = '') { const b = document.createElement('button'); b.type='button'; b.textContent=text; if(className) b.className=className; b.addEventListener('click',handler); return b; }
async function pageFor(path) {
  const r = await fetch(path, {headers:{Accept:'text/html'}});
  if (!r.ok) throw Error(`Could not load ${path}`);
  const d = new DOMParser().parseFromString(await r.text(),'text/html');
  const root = d.querySelector('main article.reading-page, main section.reading-page');
  if (!root) throw Error('Page content not found');
  return root;
}
function chapterFrom(root, name) {
  const container = document.createElement('div');
  const heading = document.createElement('h2'); heading.textContent=name; container.append(heading);
  for (const el of root.children) {
    if (el.matches('h1,.back-link')) continue;
    container.append(el.cloneNode(true));
  }
  return {name, node:container, subs:Array.from(container.querySelectorAll('h2,h3,h4')).slice(1).map(el=>labelOf(el))};
}
function splitSections(root) {
  const pieces = [];
  let current = {name:'Overview', node:document.createElement('div'), subs:[]};
  for (const el of root.children) {
    if (el.matches('h1,.back-link')) continue;
    const children = el.classList.contains('prose') ? [...el.children] : [el];
    for (const child of children) {
      if (child.tagName === 'H2') {
        if (current.node.childNodes.length) pieces.push(current);
        current={name:labelOf(child),node:document.createElement('div'),subs:[]};
      }
      current.node.append(child.cloneNode(true));
    }
  }
  if(current.node.childNodes.length) pieces.push(current);
  return pieces;
}
async function buildChapters(url, root) {
  const type = url.pathname.split('/').filter(Boolean)[0];
  const pathParts = url.pathname.split('/').filter(Boolean);
  if ((type === 'projects' || type === 'research' || type === 'experience') && pathParts.length === 1) {
    let anchors;
    let summary;
    if (type === 'projects') {
      const volume = /^#volume-[123]$/.test(url.hash) ? Number(url.hash.slice(-1)) : 1;
      summary = `Projects · Volume ${['I','II','III'][volume-1]}`;
      const section = root.querySelector(`[aria-labelledby="volume-${volume}"]`);
      anchors = section ? [...section.querySelectorAll('h3 a')] : [];
    } else {
      summary = type === 'research' ? 'Research' : 'Experience';
      anchors = [...root.querySelectorAll('.entry-list h2 a')];
    }
    const overview = {name:'Overview', node:document.createElement('div'), subs:[]};
    const h=document.createElement('h2');h.textContent='Overview';const p=document.createElement('p');p.textContent=type==='projects'?`Explore ${summary}.`:`Explore ${summary.toLowerCase()}.`;overview.node.append(h,p);
    const chapters = await Promise.all(anchors.map(async a => chapterFrom(await pageFor(new URL(a.href,url).pathname),labelOf(a))));
    return {name:summary, overview, chapters, education:false};
  }
  const name = labelOf(root.querySelector('h1'));
  let pieces = splitSections(root);
  if (type === 'education') {
    // Education uses:
    // ## Overview
    // ## Degree name
    // ### Semester name

    const prose = root.querySelector('.prose');

    const overview = {
      name: 'Overview',
      node: document.createElement('div'),
      subs: []
    };

    const groups = [];

    let activeSection = null;
    let group = null;
    let semester = null;

    if (prose) {
      for (const el of prose.children) {
        if (el.tagName === 'H2') {
          const heading = labelOf(el);

          if (heading.toLowerCase() === 'overview') {
            activeSection = 'overview';
            group = null;
            semester = null;

            overview.node.append(el.cloneNode(true));
          } else {
            activeSection = 'degree';
            semester = null;

            group = {
              name: heading,
              introduction: [],
              chapters: []
            };

            groups.push(group);
          }

          continue;
        }

        if (el.tagName === 'H3' && group) {
          semester = {
            name: labelOf(el),
            node: document.createElement('div'),
            subs: []
          };

          semester.node.append(el.cloneNode(true));
          group.chapters.push(semester);
          activeSection = 'semester';

          continue;
        }

        if (activeSection === 'overview') {
          overview.node.append(el.cloneNode(true));
        } else if (activeSection === 'degree' && group) {
          // Preserve text between the degree heading and its first semester.
          group.introduction.push(el.cloneNode(true));
        } else if (activeSection === 'semester' && semester) {
          semester.node.append(el.cloneNode(true));
        }
      }
    }

    // Put each degree's introduction after the education overview with the degree name as a heading.
    for (const degree of groups) {
      if (degree.introduction.length > 0) {
        const heading = document.createElement('h2');
        heading.textContent = degree.name;

        overview.node.append(heading);

        for (const element of degree.introduction) {
          overview.node.append(element);
        }
      }
    }

    // If there is no explicit overview, use the page description.
    if (!overview.node.childNodes.length) {
      const paragraph = document.createElement('p');
      paragraph.textContent = root.querySelector('.lead')?.textContent || name;
      overview.node.append(paragraph);
    }

    const chapters = groups.flatMap((degree) =>
      degree.chapters.map((chapter) => ({
        ...chapter,
        group: degree.name
      }))
    );

    return {
      name,
      overview,
      chapters,
      education: true
    };
  }
  const overview = pieces.find(p=>p.name==='Overview') || {name:'Overview',node:document.createElement('div'),subs:[]};
  if (!overview.node.childNodes.length) { const p=document.createElement('p');p.textContent=root.querySelector('.lead')?.textContent || name;overview.node.append(p); }
  const chapters = pieces.filter(p=>p!==overview);
  for(const c of chapters) c.subs=[...c.node.querySelectorAll('h3,h4')].map(labelOf);
  return {name,overview,chapters,education:false};
}
// Manual page breaks are Markdown horizontal rules: a line containing --- in the body.
// If a chapter has no explicit break, subsection headings give sensible starter pages.
function paginate(node) {
  const flat = [];
  for (const child of node.childNodes) {
    if (child.nodeType === Node.ELEMENT_NODE && child.classList.contains('prose')) flat.push(...child.childNodes);
    else flat.push(child);
  }
  const hasBreak = flat.some(n => n.nodeType === Node.ELEMENT_NODE && n.tagName === 'HR');
  const pages = []; let page = document.createElement('div'); let headingSeen = false;
  for (const child of flat) {
    if (child.nodeType === Node.ELEMENT_NODE && child.tagName === 'HR') { pages.push(page); page = document.createElement('div'); continue; }
    if (!hasBreak && child.nodeType === Node.ELEMENT_NODE && /^H[234]$/.test(child.tagName)) {
      if (headingSeen && page.textContent.trim()) { pages.push(page); page = document.createElement('div'); }
      headingSeen = true;
    }
    page.append(child.cloneNode(true));
  }
  pages.push(page); return pages;
}
function makeIndexEntry(item) {
  if (item.kind === 'group') { const h=document.createElement('p'); h.className='index-group'; h.textContent=item.text; return h; }
  const b=button(item.text,()=>goTo(item.page,item.anchor),item.kind==='sub'?'index-sub':'index-chapter');
  return b;
}
function renderIndex(container, items) { const div=document.createElement('div'); div.className='book-index'; for(const item of items) div.append(makeIndexEntry(item)); container.append(div); }
function makePages(book, key) {
  const indexItems=[{kind:'link',text:'Overview',key:'overview'}];
  const chapterPages=[]; let lastGroup='';
  book.chapters.forEach((chapter,i)=>{
    if(chapter.group && chapter.group!==lastGroup) {indexItems.push({kind:'group',text:chapter.group});lastGroup=chapter.group;}
    const parts=paginate(chapter.node); chapterPages.push(parts);
    indexItems.push({kind:'link',text:book.education?chapter.name:`Chapter ${i+1}: ${chapter.name}`,key:`chapter-${i}`});
    let first=true;
    parts.forEach((part,partIndex)=>{
      for(const h of part.querySelectorAll('h2,h3,h4')) {
        if(first){first=false;continue;}
        const anchor=`book-heading-${i}-${partIndex}-${indexItems.length}`; h.dataset.bookAnchor=anchor;
        indexItems.push({kind:'sub',text:labelOf(h),key:`chapter-${i}`,part:partIndex,anchor});
      }
    });
  });
  const pages=[{kind:'blank'}];
  const sizes=indexPageSizes[key] || indexPageSizes.default;
  let offset=0, pageNo=0;
  while(offset<indexItems.length) {const requested=Number(sizes[Math.min(pageNo,sizes.length-1)]); if(requested===0 && pageNo<sizes.length-1){pages.push({kind:'blank'});pageNo++;continue;} const n=Math.max(1,Number.isFinite(requested)?Math.floor(requested):7);pages.push({kind:'index',items:indexItems.slice(offset,offset+n)});offset+=n;pageNo++;}
  if(pages.length % 2 === 0) pages.push({kind:'blank'});
  const positions={overview:pages.length};
  for(const part of paginate(book.overview.node)) pages.push({kind:'content',node:part});
  book.chapters.forEach((chapter,i)=>{positions[`chapter-${i}`]=pages.length;for(const part of chapterPages[i])pages.push({kind:'content',node:part});});
  for(const item of indexItems) if(item.key)item.page=positions[item.key]+(item.part||0);
  entries=indexItems;if(pages.length%2)pages.push({kind:'blank'});
  return Array.from({length:pages.length/2},(_,i)=>[pages[i*2],pages[i*2+1]]);
}
function fill(element,p) {
  element.replaceChildren();if(!p||p.kind==='blank')return;
  if(p.kind==='index'){const h=document.createElement('h3');h.textContent='Contents';element.append(h);renderIndex(element,p.items);}
  else element.append(p.node.cloneNode(true));
}
function renderSpread(i) {
  if(!spreads.length)return;spread=Math.max(0,Math.min(i,spreads.length-1));
  fill(left,spreads[spread][0]);fill(right,spreads[spread][1]);prev.disabled=spread===0;next.disabled=spread===spreads.length-1;
  status.textContent=`Pages ${spread*2+1}–${spread*2+2} of ${spreads.length*2}`;
}
function goTo(pageNumber,anchor) {
  renderSpread(Math.floor(pageNumber/2));
  if(anchor){const target=[...dialog.querySelectorAll('.book-page [data-book-anchor]')].find(el=>el.dataset.bookAnchor===anchor);target?.scrollIntoView({block:'nearest'});}
}
async function open(url,{push=true,trigger=null,fromDocument=false}={}) {
  const id=++seq;
  try {
    const root=fromDocument?document.querySelector('main article.reading-page, main section.reading-page'):await pageFor(url.pathname);
    if(!root)throw Error('No readable page');
    const book=await buildChapters(url,root);if(id!==seq)return;
    opener=trigger||opener;title.textContent=book.name;const type=url.pathname.split('/').filter(Boolean)[0];const key=type==='projects' && url.pathname.split('/').filter(Boolean).length===1 ? `projects${/^#volume-[123]$/.test(url.hash)?url.hash.slice(-1):'1'}` : type;spreads=makePages(book,key);contents.replaceChildren();renderIndex(contents,entries);renderSpread(0);
    if(intro?.open) intro.close();if(!dialog.open)dialog.showModal();bookUrl=url.pathname+url.search+url.hash;
    if(push)history.pushState({reader:true},'',bookUrl);dialog.querySelector('[data-reader-close]').focus();
  } catch(e) { if(id===seq && !fromDocument) location.href=url.href; else { document.body.classList.remove('direct-reader'); console.error('Reader unavailable; regular page remains available.',e); } }
}
if(dialog){prev.addEventListener('click',()=>renderSpread(spread-1));next.addEventListener('click',()=>renderSpread(spread+1));dialog.querySelector('[data-to-index]').addEventListener('click',()=>renderSpread(0));dialog.querySelector('[data-reader-close]').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener('keydown',e=>{if(e.target.closest('input,textarea,select,[contenteditable="true"]'))return;if(e.key==='ArrowRight'){e.preventDefault();renderSpread(spread+1);}if(e.key==='ArrowLeft'){e.preventDefault();renderSpread(spread-1);}});dialog.addEventListener('close',()=>{seq++;if(direct){location.href='/';return;}if(bookUrl&&location.pathname!=='/')history.pushState({home:true},'','/');bookUrl=null;if(opener?.isConnected)opener.focus();});}
document.addEventListener('click',e=>{const a=e.target.closest('a');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||a.target||a.hasAttribute('download'))return;const u=new URL(a.href,location.href);if(u.origin!==location.origin||!supported.test(u.pathname)||(!isHome()&&!dialog?.open))return;e.preventDefault();open(u,{trigger:a});});
window.addEventListener('popstate',()=>{const u=new URL(location.href);if(u.pathname==='/'){bookUrl=null;if(dialog?.open)dialog.close();}else if(supported.test(u.pathname))open(u,{push:false});});
if(!isHome() && supported.test(location.pathname) && dialog){direct=true;document.body.classList.add('direct-reader');open(new URL(location.href),{push:false,fromDocument:true});}
if(intro){const start=()=>{if(!intro.open&&!dialog?.open)intro.showModal();};document.querySelectorAll('[data-intro-open]').forEach(x=>x.addEventListener('click',start));const stop=()=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches){intro.close();return;}intro.classList.add('rolling');setTimeout(()=>{intro.close();intro.classList.remove('rolling');},320);};intro.querySelectorAll('[data-intro-close]').forEach(x=>x.addEventListener('click',stop));intro.addEventListener('click',e=>{if(e.target===intro)stop();});intro.addEventListener('cancel',e=>{e.preventDefault();stop();});try{if(!sessionStorage.getItem('library-intro-seen')){start();sessionStorage.setItem('library-intro-seen','1');}}catch{}}
