import {MatIconRegistry} from '@angular/material/icon';
import {DomSanitizer} from '@angular/platform-browser';

// Simple brand marks (24x24) for the song web link button
const ICONS: Record<string, string> = {
  'brand-youtube': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="1.5" y="5" width="21" height="14" rx="4.5" fill="#FF0000"/><path d="M10 8.8v6.4l5.6-3.2z" fill="#fff"/></svg>`,
  'brand-spotify': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1DB954"/><g fill="none" stroke="#fff" stroke-linecap="round"><path d="M6.6 9.4c3.7-1.2 7.8-.9 11 .9" stroke-width="1.9"/><path d="M7.2 12.6c3.1-.9 6.4-.6 9.1.8" stroke-width="1.6"/><path d="M7.8 15.6c2.5-.6 5-.4 7.2.7" stroke-width="1.3"/></g></svg>`,
  'brand-facebook': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1877F2"/><path d="M13.4 23v-8.2h2.7l.4-3.2h-3.1V9.6c0-.9.3-1.5 1.6-1.5h1.6V5.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.4H7.5v3.2h2.7V23z" fill="#fff"/></svg>`,
  'brand-instagram': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".35" stop-color="#FA7E1E"/><stop offset=".65" stop-color="#D62976"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#ig)"/><rect x="5.5" y="5.5" width="13" height="13" rx="4" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="16.4" cy="7.6" r="1.1" fill="#fff"/></svg>`,
  'brand-tiktok': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#111"/><path d="M14.6 5.5h2c.2 1.5 1.3 2.7 2.8 2.9v2c-1 0-2-.3-2.8-.9v4.6a4 4 0 1 1-4-4h.6v2.1a1.9 1.9 0 1 0 1.4 1.8z" fill="#25F4EE" transform="translate(-.6 -.4)"/><path d="M14.6 5.5h2c.2 1.5 1.3 2.7 2.8 2.9v2c-1 0-2-.3-2.8-.9v4.6a4 4 0 1 1-4-4h.6v2.1a1.9 1.9 0 1 0 1.4 1.8z" fill="#FE2C55" transform="translate(.6 .4)"/><path d="M14.6 5.5h2c.2 1.5 1.3 2.7 2.8 2.9v2c-1 0-2-.3-2.8-.9v4.6a4 4 0 1 1-4-4h.6v2.1a1.9 1.9 0 1 0 1.4 1.8z" fill="#fff"/></svg>`,
  'brand-soundcloud': `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#FF5500"/><path d="M10.5 9.2a4.4 4.4 0 0 1 8.2 1.9 2.4 2.4 0 0 1-.4 4.8h-7.8z" fill="#fff"/><g stroke="#fff" stroke-width="1.1" stroke-linecap="round"><path d="M9.2 10.2v5.6"/><path d="M7.7 11v4.8"/><path d="M6.2 12v3.8"/><path d="M4.7 13v2.8"/></g></svg>`,
};

let registered = false;

// Safe to call from several components: icons are only registered once
export function registerBrandIcons(registry: MatIconRegistry, sanitizer: DomSanitizer) {
  if (registered) return;
  for (const [name, svg] of Object.entries(ICONS)) {
    registry.addSvgIconLiteral(name, sanitizer.bypassSecurityTrustHtml(svg));
  }
  registered = true;
}
