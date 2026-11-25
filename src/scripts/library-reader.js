document.documentElement.classList.add('js');
// Progressive enhancement: the existing hrefs still work without JavaScript.
const dialog = document.querySelector('.reader-dialog');
const intro = document.querySelector('.intro-dialog');
const title = document.querySelector('#reader-title');
const page = document.querySelector('[data-reader-page]');
const index = document.querySelector('[data-reader-index]');
const prev = document.querySelector('[data-prev]');
const next = document.querySelector('[data-next]');
const position = document.querySelector('[data-position]');
let chapters = [];
let current = 0;
let opener = null;
let currentUrl = null;
let requestId = 0;
const isHome = () => document.body.classList.contains('library-page');

function renderChapter(i) {
  if (!chapters.length) return;
  current = Math.max(0, Math.min(i, chapters.length - 1));
  page.replaceChildren(...chapters[current].nodes.map((node) => node.cloneNode(true)));
  page.scrollTop = 0;
  prev.disabled = current === 0;
  next.disabled = current === chapters.length - 1;
  position.textContent = `Chapter ${current + 1} of ${chapters.length}`;
  index.querySelectorAll('button').forEach((button, n) => {
    if (n === current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function splitContent(root) {
  // Sections and articles are logical chapters for listings. H2 headings split long articles.
  const blocks = Array.from(root.children).filter((el) => !el.classList.contains('back-link'));
  const groups = [];
  let group = { title: 'Overview', nodes: [] };
  for (const el of blocks) {
    if (el.tagName === 'H1') continue;
    if (el.tagName === 'SECTION' && el.querySelector('h2')) {
      if (group.nodes.length) groups.push(group);
      groups.push({ title: el.querySelector('h2').textContent.trim(), nodes: [el] });
      group = { title: 'More', nodes: [] };
    } else if (el.tagName === 'H2') {
      if (group.nodes.length) groups.push(group);
      group = { title: el.textContent.trim(), nodes: [el] };
    } else if (el.classList.contains('prose')) {
      for (const child of Array.from(el.children)) {
        if (child.tagName === 'H2') {
          if (group.nodes.length) groups.push(group);
          group = { title: child.textContent.trim(), nodes: [child] };
        } else group.nodes.push(child);
      }
    } else group.nodes.push(el);
  }
  if (group.nodes.length) groups.push(group);
  return groups.length ? groups : [{ title: 'Overview', nodes: [root] }];
}

async function openReader(url, { push = true, trigger = null } = {}) {
  const id = ++requestId;
  try {
    const response = await fetch(url.pathname, { headers: { Accept: 'text/html' } });
    if (!response.ok) throw new Error('Page unavailable');
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (id !== requestId) return;
    const root = doc.querySelector('main article.reading-page, main section.reading-page');
    if (!root) throw new Error('Page content unavailable');
    opener = trigger || opener;
    title.textContent = root.querySelector('h1')?.textContent || 'Book';
    chapters = splitContent(root);
    index.replaceChildren();
    chapters.forEach((chapter, n) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = chapter.title;
      button.addEventListener('click', () => renderChapter(n));
      li.append(button); index.append(li);
    });
    let initial = 0;
    if (url.hash) {
      const id = decodeURIComponent(url.hash.slice(1));
      const found = chapters.findIndex((chapter) => chapter.nodes.some((node) => node.id === id || node.querySelector?.(`#${CSS.escape(id)}`)));
      if (found >= 0) initial = found;
    }
    renderChapter(initial);
    if (intro?.open) intro.close();
    if (!dialog.open) dialog.showModal();
    currentUrl = url.pathname + url.search + url.hash;
    if (push) history.pushState({ libraryReader: true }, '', currentUrl);
    dialog.querySelector('[data-reader-close]').focus();
  } catch (error) {
    if (id === requestId) location.href = url.href; // Real page remains the fallback.
  }
}

if (dialog) {
  prev.addEventListener('click', () => renderChapter(current - 1));
  next.addEventListener('click', () => renderChapter(current + 1));
  dialog.querySelector('[data-reader-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (event) => {
    if (event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); renderChapter(current + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); renderChapter(current - 1); }
  });
  dialog.addEventListener('close', () => {
    requestId++;
    if (isHome() && currentUrl && location.pathname !== '/') history.pushState({ libraryHome: true }, '', '/');
    currentUrl = null;
    if (opener?.isConnected) opener.focus();
  });
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !isHome() || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target || link.hasAttribute('download')) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || url.pathname === '/' || !/^\/(projects|research|experience|education|about|contact|skills|downloads|awards|certifications|research-interests|exploring|interests)\//.test(url.pathname)) return;
  event.preventDefault();
  openReader(url, { trigger: link });
});
window.addEventListener('popstate', () => {
  if (!isHome()) return;
  const url = new URL(location.href);
  if (url.pathname === '/') { currentUrl = null; if (dialog?.open) dialog.close(); }
  else openReader(url, { push: false });
});

if (intro) {
  const openIntro = () => { if (!intro.open && !dialog?.open) intro.showModal(); };
  document.querySelectorAll('[data-intro-open]').forEach((button) => button.addEventListener('click', openIntro));
  const rollAway = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { intro.close(); return; }
    intro.classList.add('rolling');
    setTimeout(() => { intro.close(); intro.classList.remove('rolling'); }, 320);
  };
  intro.querySelectorAll('[data-intro-close]').forEach((button) => button.addEventListener('click', rollAway));
  intro.addEventListener('click', (event) => { if (event.target === intro) rollAway(); });
  intro.addEventListener('cancel', (event) => { event.preventDefault(); rollAway(); });
  // A failure to access storage should never prevent browsing.
  try { if (!sessionStorage.getItem('library-intro-seen')) { openIntro(); sessionStorage.setItem('library-intro-seen', '1'); } } catch { /* no auto-open when storage is unavailable */ }
}
