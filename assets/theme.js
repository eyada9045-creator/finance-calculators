/* Light and dark toggle. The theme itself is set before paint by a small inline
   script in the head; this file only flips it, remembers the choice and keeps
   the button's label in step. With no stored choice the system setting wins. */

const root = document.documentElement;
const toggle = document.querySelector('[data-theme-toggle]');

function readStored() {
  try {
    return localStorage.getItem('theme');
  } catch (error) {
    return null;
  }
}

if (toggle) {
  function sync() {
    const dark = root.dataset.theme === 'dark';
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
  }

  toggle.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch (error) {
      /* a blocked storage call still leaves the theme applied for this page */
    }
    sync();
  });

  const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  if (media && media.addEventListener) {
    media.addEventListener('change', (event) => {
      if (readStored()) return;
      root.dataset.theme = event.matches ? 'dark' : 'light';
      sync();
    });
  }

  sync();
}
