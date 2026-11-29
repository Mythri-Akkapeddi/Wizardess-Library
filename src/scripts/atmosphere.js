// This changes the illustrated room's atmosphere, not the device brightness.
const controls = [...document.querySelectorAll('[data-candle-toggle]')];
const preferenceKey = 'wizardess-candlelight';
let warm = false;
try { warm = localStorage.getItem(preferenceKey) === 'on'; } catch { /* storage is optional */ }
function renderCandle() {
  document.documentElement.dataset.candlelight = warm ? 'on' : 'off';
  controls.forEach((control) => {
    control.setAttribute('aria-pressed', String(warm));
    const label = control.querySelector('span') || control;
    label.textContent = warm ? 'Candlelight: on' : 'Candlelight: off';
  });
}
controls.forEach((control) => control.addEventListener('click', () => {
  warm = !warm;
  try { localStorage.setItem(preferenceKey, warm ? 'on' : 'off'); } catch { /* browsing still works */ }
  renderCandle();
}));
renderCandle();
document.documentElement.classList.add('atmosphere-ready');

// A brief highlight marks where the scroll comes to rest; no motion when requested.
const intro = document.querySelector('.intro-dialog');
const scroll = document.querySelector('.scroll-hotspot');
intro?.addEventListener('close', () => {
  if (!scroll || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  scroll.classList.remove('just-settled');
  void scroll.offsetWidth;
  scroll.classList.add('just-settled');
});
scroll?.addEventListener('animationend', () => scroll.classList.remove('just-settled'));
