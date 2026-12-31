const releaseFallback = {
  version: '5.0.3',
  releaseDate: 'December 31, 2026',
  downloadUrl: 'https://github.com/Abeerporwal/clipped/releases/download/v5.0.3/Clipped-5.0.3.dmg',
  downloadName: 'Clipped-5.0.3.dmg',
  fileSize: '3.1 MB',
  minimumMacOS: 'macOS 14 or later',
  architectures: 'Apple silicon + Intel',
  siteUrl: 'https://abeerporwal.github.io/clipped/'
};
let currentRelease = { ...releaseFallback };

const galleryItems = [
  { src: 'assets__screens__history.png', title: 'Clipboard history', description: 'Search the clips you have saved and return to one when you need it.' },
  { src: 'assets__screens__formatted-text.png', title: 'Formatting choices', description: 'Choose to paste rich text with formatting or as plain text.' },
  { src: 'assets__screens__rich-preview.png', title: 'Rich text preview', description: 'Inspect a formatted clip before you prepare it.' },
  { src: 'assets__screens__image-ocr.png', title: 'Image and recognized text', description: 'Keep the image or choose text recognized on your Mac.' },
  { src: 'assets__screens__paste-stack.png', title: 'Paste Stack', description: 'Select clips in order and move through them in the destination app.' },
  { src: 'assets__screens__sources.png', title: 'Sources and content types', description: 'See source information and distinguish text, files and image clips.' },
  { src: 'assets__screens__settings.png', title: 'General settings', description: 'Review clipboard monitoring, appearance, menu bar and access.' },
  { src: 'assets__screens__permissions.png', title: 'Permissions onboarding', description: 'Clipped explains Clipboard, Accessibility and Input Monitoring access.' },
  { src: 'assets__screens__light-preview.png', title: 'Light appearance', description: 'Clipped supports system, light and dark appearance choices.' },
  { src: 'assets__screens__dark-preview.png', title: 'Dark appearance', description: 'The same preview in dark appearance.' },
  { src: 'assets__screens__welcome.png', title: 'Welcome and setup', description: 'Choose a display name and appearance; the shortcut practice uses sample data.' },
  { src: 'assets__screens__stack-auto.png', title: 'Paste Stack progress pill', description: 'A movable on-screen indicator shows the current item and what comes next.' },
  { src: 'assets__screens__configuration__general.png', title: 'General settings', description: 'Launch at login, clipboard monitoring, direct paste and menu preferences.' },
  { src: 'assets__screens__configuration__access.png', title: 'Access settings', description: 'Native Clipboard, Accessibility and Input Monitoring controls in a sample profile.' },
  { src: 'assets__screens__configuration__appearance.png', title: 'Appearance settings', description: 'First name, theme, window size and row density.' },
  { src: 'assets__screens__configuration__shortcuts.png', title: 'Shortcut settings', description: 'Set a shortcut and review the built-in keyboard controls.' },
  { src: 'assets__screens__configuration__storage.png', title: 'Storage settings', description: 'Choose history limits and review the two history removal options.' },
  { src: 'assets__screens__configuration__privacy.png', title: 'Privacy settings', description: 'Monitor clipboard, skip likely secrets and configure app exclusions.' },
  { src: 'assets__screens__configuration__about.png', title: 'About Clipped', description: 'Clipped 4.0.0, as captured from the native app.' }
];

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

async function readReleaseConfig() {
  let release = { ...releaseFallback };
  try {
    const response = await fetch('release-config.json', { cache: 'no-cache' });
    if (response.ok) release = { ...release, ...await response.json() };
  } catch { /* Opening the static page from disk keeps the baked-in release values. */ }
  currentRelease = release;
  document.querySelectorAll('[data-download]').forEach((link) => {
    link.href = release.downloadUrl;
    link.download = release.downloadName || 'Clipped-5.0.3.dmg';
    link.setAttribute('aria-label', `Download Clipped test beta ${release.version}`);
  });
  document.querySelectorAll('[data-release-date]').forEach((node) => { node.textContent = release.releaseDate; });
  document.querySelectorAll('[data-file-size]').forEach((node) => { node.textContent = `${release.fileSize} DMG`; });
  document.querySelectorAll('[data-version]').forEach((node) => { node.textContent = release.version; });
  document.title = `Clipped — Copy more. Forget nothing. · ${release.version}`;
  document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    const canonicalURL = release.siteUrl ? new URL(release.siteUrl, location.origin) : new URL(location.href);
    canonicalURL.hash = '';
    canonicalURL.search = '';
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.append(canonical);
    }
    canonical.href = canonicalURL.href;
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalURL.href);
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', new URL('assets__screens__history.png', canonicalURL).href);
  }
  document.querySelector('#report-version')?.setAttribute('value', release.version);
  if (document.querySelector('#report-version')) document.querySelector('#report-version').value = release.version;
  document.querySelectorAll('.download-copy .eyebrow').forEach((node) => { node.innerHTML = `<span class="status-dot"></span> Clipped Test Beta · v${escapeHTML(release.version)}`; });
  document.querySelectorAll('.download-details div:nth-child(2) b').forEach((node) => { node.textContent = release.minimumMacOS; });
  document.querySelectorAll('.download-details div:nth-child(3) b').forEach((node) => { node.textContent = release.architectures; });
}

readReleaseConfig();

// Navigation, section indicators and low-motion entrance reveals.
const header = document.querySelector('#site-header');
const nav = document.querySelector('#primary-nav');
const navToggle = document.querySelector('.mobile-nav-toggle');
const navLinks = [...document.querySelectorAll('.primary-nav a')];

function setHeaderState() {
  header?.classList.toggle('is-scrolled', window.scrollY > 12);
}
setHeaderState();
window.addEventListener('scroll', setHeaderState, { passive: true });

navToggle?.addEventListener('click', () => {
  const expanded = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!expanded));
  navToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  nav?.classList.toggle('is-open', !expanded);
});
navLinks.forEach((link) => link.addEventListener('click', () => {
  nav?.classList.remove('is-open');
  navToggle?.setAttribute('aria-expanded', 'false');
  navToggle?.setAttribute('aria-label', 'Open navigation');
}));

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroArt = document.querySelector('.hero-art');
if (!reducedMotion && heroArt && window.matchMedia('(min-width: 801px)').matches) {
  heroArt.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    const bounds = heroArt.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
    const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    heroArt.style.setProperty('--mx', `${(x * 2.4).toFixed(2)}deg`);
    heroArt.style.setProperty('--my', `${(-y * 1.6).toFixed(2)}deg`);
    heroArt.style.setProperty('--tx', `${(x * 3).toFixed(1)}px`);
    heroArt.style.setProperty('--ty', `${(y * 3).toFixed(1)}px`);
    heroArt.classList.add('has-parallax');
  });
  heroArt.addEventListener('pointerleave', () => {
    heroArt.classList.remove('has-parallax');
    heroArt.style.removeProperty('--mx');
    heroArt.style.removeProperty('--my');
    heroArt.style.removeProperty('--tx');
    heroArt.style.removeProperty('--ty');
  });
}
const revealNodes = document.querySelectorAll('.reveal');
if (reducedMotion || !('IntersectionObserver' in window)) {
  revealNodes.forEach((node) => node.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.09, rootMargin: '0px 0px -20px 0px' });
  revealNodes.forEach((node) => revealObserver.observe(node));
}

if ('IntersectionObserver' in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navLinks.forEach((link) => link.classList.toggle('is-active', link.hash === `#${entry.target.id}`));
    });
  }, { rootMargin: '-25% 0px -65% 0px' });
  navLinks.forEach((link) => {
    const target = document.querySelector(link.hash);
    if (target) sectionObserver.observe(target);
  });
}

// Keyboard-friendly screenshot gallery with image count, zoom and touch swipes.
const modal = document.querySelector('#gallery-modal');
const modalImage = document.querySelector('#modal-image');
const modalTitle = document.querySelector('#modal-title');
const modalDescription = document.querySelector('#modal-description');
const modalCount = document.querySelector('#modal-count');
const modalZoom = document.querySelector('.modal-zoom');
let galleryIndex = 0;
let lastGalleryTrigger = null;
let touchStartX = null;

function showGalleryItem(index) {
  galleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[galleryIndex];
  modalImage.classList.remove('zoomed');
  modalImage.src = item.src;
  modalImage.alt = item.title;
  modalTitle.textContent = item.title;
  modalDescription.textContent = item.description;
  modalCount.textContent = `${String(galleryIndex + 1).padStart(2, '0')} / ${String(galleryItems.length).padStart(2, '0')}`;
  modalZoom?.setAttribute('aria-pressed', 'false');
}

function openGallery(index, trigger) {
  lastGalleryTrigger = trigger;
  showGalleryItem(index);
  modal.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => {
    modal.classList.add('is-open');
    modal.querySelector('.modal-close')?.focus();
  });
}

function closeGallery() {
  modal.classList.remove('is-open');
  document.body.classList.remove('modal-open');
  window.setTimeout(() => { modal.hidden = true; }, reducedMotion ? 0 : 250);
  lastGalleryTrigger?.focus();
}

document.querySelectorAll('[data-gallery]').forEach((button) => {
  button.addEventListener('click', () => openGallery(Number(button.dataset.gallery), button));
});
modal.querySelector('.modal-close')?.addEventListener('click', closeGallery);
modal.querySelector('.modal-prev')?.addEventListener('click', () => showGalleryItem(galleryIndex - 1));
modal.querySelector('.modal-next')?.addEventListener('click', () => showGalleryItem(galleryIndex + 1));
modalZoom?.addEventListener('click', () => {
  const zoomed = modalImage.classList.toggle('zoomed');
  modalZoom.setAttribute('aria-pressed', String(zoomed));
  modalZoom.textContent = zoomed ? 'Fit' : 'Zoom';
});
modalImage?.addEventListener('touchstart', (event) => { touchStartX = event.changedTouches[0]?.clientX ?? null; }, { passive: true });
modalImage?.addEventListener('touchend', (event) => {
  if (touchStartX === null) return;
  const delta = event.changedTouches[0].clientX - touchStartX;
  if (Math.abs(delta) > 50) showGalleryItem(galleryIndex + (delta < 0 ? 1 : -1));
  touchStartX = null;
}, { passive: true });
modal?.addEventListener('click', (event) => { if (event.target === modal) closeGallery(); });
document.addEventListener('keydown', (event) => {
  if (modal?.hidden) return;
  if (event.key === 'Escape') closeGallery();
  if (event.key === 'ArrowLeft') showGalleryItem(galleryIndex - 1);
  if (event.key === 'ArrowRight') showGalleryItem(galleryIndex + 1);
});

async function writeWebsiteText(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch { /* Fall back for browsers that block the Clipboard API. */ }
  const previousFocus = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.position = 'fixed';
  field.style.left = '-9999px';
  document.body.append(field);
  field.select();
  let copied = false;
  try { copied = document.execCommand('copy'); } catch { /* The user can copy manually. */ }
  field.remove();
  previousFocus?.focus({ preventScroll: true });
  return copied;
}

async function writeDemoText(text, successMessage) {
  const copied = await writeWebsiteText(text);
  document.querySelector('#demo-live').textContent = copied
    ? `${successMessage} The browser clipboard was written after your click.`
    : 'Clipboard writing is unavailable. Select the sample text in its preview and copy it manually.';
  return copied;
}
