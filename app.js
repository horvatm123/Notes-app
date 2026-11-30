'use strict';

const $ = id => document.getElementById(id);
// folder colors (bright); OLD_COLORS are the softer ones from v1.0, converted on start
// v1.4.0: brown and white added at the end (the order of the first 8 must stay, OLD_COLORS map to them by position)
const WHITE = '#ffffff';
// v1.4.2: ONE palette for everything (folders, text color, highlight, underline, accent), always in this order
const PALETTE = [['red', 'Crvena', '#ff2d3d'], ['orange', 'Narančasta', '#ff7a00'], ['yellow', 'Žuta', '#ffc400'],
  ['green', 'Zelena', '#00c853'], ['teal', 'Tirkizna', '#00b8d4'], ['blue', 'Plava', '#2f6bff'],
  ['purple', 'Ljubičasta', '#9b3dff'], ['pink', 'Ružičasta', '#ff2d8a'], ['brown', 'Smeđa', '#a0622d'],
  ['white', 'Bijela', WHITE]];
const COLORS = PALETTE.map(c => c[2]);
// color for drawing a folder: white is shown light grey in the light theme, otherwise it would not be visible
const fcol = c => c === WHITE ? 'var(--folder-white)' : c;
const OLD_COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
// accent: same palette without white (buttons, links and checkboxes need a color that shows on a white card);
// the shades are a bit deeper than the folder ones, so white text on a button stays readable
const ACCENT_SHADES = { red: '#ee2b3b', orange: '#ff6a00', yellow: '#f2b000', green: '#00a651', teal: '#009d9a',
  blue: '#2f6bff', purple: '#8a3dff', pink: '#f0287a', brown: '#a0622d' };
const ACCENTS = PALETTE.filter(c => ACCENT_SHADES[c[0]]).map(([v, name]) => [v, ACCENT_SHADES[v], name]);
const DEFAULT_SETTINGS = { theme: 'system', accent: 'blue', font: 'dm', size: 'l' };
// formatting options; names map to CSS variables (--t-*, --h-*) so dark mode can adjust them
const TEXT_COLORS = PALETTE.map(([v, name]) => [v, name]);
const HL_COLORS = TEXT_COLORS;
const UL_COLORS = [['fg', 'Obična'], ...TEXT_COLORS];
const SIZES = [['s', 'Mala', '.85em'], ['', 'Normalna', '1em'], ['l', 'Velika', '1.25em'], ['xl', 'Najveća', '1.55em']];
const LISTS = [['bullet', '•', 'Točke'], ['number', '1.', 'Brojevi'], ['dash', '–', 'Crtice'], ['arrow', '→', 'Strelice']];
const STYLE_VALUES = {
  'data-c': new Set(TEXT_COLORS.map(c => c[0])),
  'data-h': new Set(HL_COLORS.map(c => c[0])),
  'data-u': new Set(UL_COLORS.map(c => c[0])),
  'data-fs': new Set(['s', 'l', 'xl']),
};
const APP_VERSION = '1.7.1';
const MAX_IMG = 1280;          // longest image side in px after resizing
const SAVE_DELAY = 500;        // ms of inactivity before autosave
const KDF_ITERATIONS = 600000; // PBKDF2 rounds: makes PIN guessing slow
const LEGACY_ITERATIONS = 250000; // rounds used by the old text password (v2)
const PIN_LENGTH = 6;
const LOCK_AFTER_MS = 60000;   // an open locked note closes if the app was hidden longer than this

/* ---------------- Icons (inline SVG) ---------------- */

const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
  list: '<rect x="4" y="4.5" width="16" height="6" rx="1.5"/><rect x="4" y="13.5" width="16" height="6" rx="1.5"/>',
  dots: '<circle cx="12" cy="5.5" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="18.5" r="1.7" fill="currentColor" stroke="none"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  unlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/>',
  trash: '<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>',
  share: '<path d="M12 4v11M8 8l4-4 4 4M5 14v5h14v-5"/>',
  copy: '<rect x="8" y="8" width="11" height="12" rx="2"/><path d="M5 16V5a1 1 0 0 1 1-1h9"/>',
  folder: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  notes: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  download: '<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14"/>',
  upload: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 19.5h14"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  photo: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.7"/><path d="M20.5 16.5l-5-5L7 19"/>',
  list: '<circle cx="5" cy="6.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="5" cy="17.5" r="1.2" fill="currentColor" stroke="none"/><path d="M9.5 6.5H20M9.5 12H20M9.5 17.5H20"/>',
  checklist: '<rect x="3.5" y="4" width="6.5" height="6.5" rx="1.6"/><path d="M5.2 7.3l1.3 1.3 2-2.3"/><rect x="3.5" y="13.5" width="6.5" height="6.5" rx="1.6"/><path d="M13.5 7.3H20.5M13.5 16.8H20.5"/>',
  highlight: '<path d="M14.5 4.5l5 5-8 8H7v-4.5z"/><path d="M12 7l5 5"/>',
  home: '<path d="M4 11l8-7 8 7"/><path d="M6.5 9.5V20h11V9.5"/><path d="M10 20v-5h4v5"/>',
  folders: '<path d="M3 8.5a2 2 0 0 1 2-2h3.5l1.8 1.8H16a2 2 0 0 1 2 2V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M6.5 4.5h3l1.5 1.5h7a2.5 2.5 0 0 1 2.5 2.5v6"/>',
  // gear (same shape as the Lucide "settings" icon)
  settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
  cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .4-8 6 6 0 0 0-11.5 1.6A3.3 3.3 0 0 0 7 18.5z"/>',
  apps: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><path d="M16.5 13.5v6M13.5 16.5h6"/>',
  phone: '<rect x="6.5" y="3" width="11" height="18" rx="2.5"/><path d="M10.5 18h3"/>',
  indent: '<path d="M4 5.5h16M11 10h9M11 14h9M4 18.5h16M4 9l3.5 3L4 15"/>',
  outdent: '<path d="M4 5.5h16M11 10h9M11 14h9M4 18.5h16M7.5 9L4 12l3.5 3"/>',
  // pushpin (same shape as the Lucide "pin" icon)
  pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
  unpin: '<path d="M12 17v5"/><path d="M15 9.34V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H7.89"/><path d="M2 2l20 20"/><path d="M9 9v1.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h11"/>',
  sync: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/>',
  palette: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.2-1.5-1.2-2.6 0-.9.7-1.4 1.6-1.4h2.1a4.2 4.2 0 0 0 4.2-4.2C20.5 6.5 16.7 3.5 12 3.5z"/><circle cx="7.8" cy="11" r="1.1" fill="currentColor" stroke="none"/><circle cx="10.5" cy="7.5" r="1.1" fill="currentColor" stroke="none"/><circle cx="15" cy="7.8" r="1.1" fill="currentColor" stroke="none"/>',
};
const icon = name =>
  `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" ` +
  `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

/* ---------------- State ---------------- */

let db;
let folders = [];
let filter = 'home';           // 'home' (no folder), 'all' or folder id; the app always starts at home
let query = '';
let searchOpen = false;
let view = 'home';
let viewMode = loadPref('viewMode', 'list');   // 'list' or 'grid'
let settings = loadSettings();
let current = null;            // note being edited (plain text, memory only)
let currentKey = null;         // key of the open locked note (memory only, never stored)
let openFolderId = null;       // locked folder that is currently unlocked
let folderKey = null;          // its key (memory only); forgotten when leaving the folder
let animateList = true;        // next render animates the cards in
let dirty = false;
let saveTimer = null;
let lastRange = null;          // last caret position inside the editor
let homeScroll = 0;
let hiddenAt = 0;
let sheetOpen = false;
let sheetOnClose = null;
let drawerOpen = false;

function loadPref(key, def) {
  try { return localStorage.getItem(key) || def; } catch { return def; }
}
function savePref(key, value) {
  try { localStorage.setItem(key, value); } catch { /* storage not available */ }
}

/* ---------------- Settings (theme, accent color, font, text size, date) ---------------- */

function loadSettings() {
  let s = {};
  try { s = JSON.parse(loadPref('settings', '{}')) || {}; } catch { /* ignore */ }
  if (s.font === 'sans') s.font = 'system';       // v1.1.0 name of the system font
  delete s.dateMode;                             // removed in v1.2.0: cards always show the creation date
  return { ...DEFAULT_SETTINGS, ...s };
}

const darkQuery = matchMedia('(prefers-color-scheme: dark)');

function applySettings() {
  const r = document.documentElement;
  const dark = settings.theme === 'dark' || (settings.theme === 'system' && darkQuery.matches);
  r.dataset.theme = dark ? 'dark' : 'light';
  r.dataset.font = settings.font;
  r.dataset.size = settings.size;
  r.dataset.accent = settings.accent;
  // color of the phone's status bar
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0e0e11' : '#f4f5f9';
}

function setSetting(key, value) {
  settings[key] = value;
  savePref('settings', JSON.stringify(settings));
  applySettings();
}
darkQuery.addEventListener?.('change', () => { if (settings.theme === 'system') applySettings(); });

/* ---------------- Database (IndexedDB) ---------------- */

function openDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open('biljeske', 3);
    r.onupgradeneeded = () => {
      const d = r.result;
      for (const s of ['notes', 'folders', 'meta'])
        if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: 'id' });
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
const req = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const store = (s, mode) => db.transaction(s, mode).objectStore(s);
const getAll = s => req(store(s, 'readonly').getAll());
const getOne = (s, id) => req(store(s, 'readonly').get(id));
// every change on this device is also sent to Google Drive a few seconds later (if connected)
const put = (s, o) => req(store(s, 'readwrite').put(o)).then(r => (syncSoon(), r));
const del = (s, id) => req(store(s, 'readwrite').delete(id)).then(r => (syncSoon(), r));

async function updateNote(id, patch) {
  const n = await getOne('notes', id);
  if (!n) return;
  for (const [k, v] of Object.entries(patch)) {
    if (v === undefined) delete n[k]; else n[k] = v;
  }
  await put('notes', n);
}

/* ---------------- Helpers ---------------- */

const folderById = id => folders.find(f => f.id === id);
// lowercase + strip diacritics, so "sesir" finds "šešir"
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}

function show(v) {
  const prev = view;
  view = v;
  for (const id of ['home', 'editor']) {
    const e = $(id);
    e.hidden = id !== v;
    // coming back from the editor, the list slides in from the left (like going back)
    if (id === v && prev !== v) restartAnimation(e, v === 'home' && prev === 'editor' ? 'enter-back' : 'enter');
  }
}

// "19. 11. 2026." (v1.4.3: the year is always shown)
function formatDay(ts) {
  const d = new Date(ts);
  return `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}.`;
}
// "19. 11. 2026. u 14:35"
function formatDate(ts) {
  const d = new Date(ts);
  const pad = n => String(n).padStart(2, '0');
  return `${formatDay(ts)} u ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
// cards show when the note was created; v1.0 notes have no creation time, so their last edit is used
const createdOf = n => n.created || n.updated;

// Convert old plain-text notes (from the first version) to HTML
function textToHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  return text.split('\n').map(line => {
    div.textContent = line;
    return '<div>' + (div.innerHTML || '<br>') + '</div>';
  }).join('');
}
const noteHtml = n => (n.html != null ? n.html : textToHtml(n.body));
const countImages = html => (html.match(/<img\b/gi) || []).length;

/* Only keep the tags/attributes the editor itself produces.
   Protects against broken or malicious HTML (paste, future sync). */
const ALLOWED = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI', 'P', 'DIV', 'BR', 'IMG', 'SPAN']);
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'LINK', 'META', 'TEMPLATE', 'NOSCRIPT', 'SVG', 'MATH']);

function sanitize(html) {
  const doc = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
  const walk = node => {
    for (const e of [...node.childNodes]) {
      if (e.nodeType === Node.TEXT_NODE) continue;
      if (e.nodeType !== Node.ELEMENT_NODE) { e.remove(); continue; }
      const tag = e.tagName.toUpperCase();
      if (DROP.has(tag)) { e.remove(); continue; }
      walk(e);
      if (!ALLOWED.has(tag)) { e.replaceWith(...e.childNodes); continue; }
      for (const a of [...e.attributes]) {
        const keep =
          (tag === 'IMG' && a.name === 'src' && /^data:image\/(png|jpeg|gif|webp);base64,/i.test(a.value)) ||
          (tag === 'IMG' && a.name === 'alt') ||
          (tag === 'UL' && a.name === 'class' && /^(todo|dash|arrow)$/.test(a.value)) ||
          (tag === 'SPAN' && STYLE_VALUES[a.name]?.has(a.value)) ||
          (tag === 'LI' && a.name === 'data-checked' && a.value === 'true');
        if (!keep) e.removeAttribute(a.name);
      }
      if (tag === 'IMG' && !e.hasAttribute('src')) e.remove();
      else if (tag === 'SPAN' && !e.attributes.length) e.replaceWith(...e.childNodes);   // plain span adds nothing
    }
  };
  walk(doc.body);
  return doc.body.innerHTML.replace(/\u200B/g, '');   // remove caret helper characters
}

function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------------- Navigation ----------------
   Every screen/overlay is a "layer" with its own browser-history entry,
   so the phone's back gesture closes the top layer instead of the app. */

const layers = [];
let popWaiters = [];

function pushLayer(close) {
  layers.push(close);
  history.pushState({ depth: layers.length }, '');
}

// close the top layer; resolves when it is closed
function back() {
  return new Promise(res => { popWaiters.push(res); history.back(); });
}

window.addEventListener('popstate', async () => {
  const close = layers.pop();
  if (close) await close();
  const waiters = popWaiters;
  popWaiters = [];
  waiters.forEach(r => r());
});

function updateScrim() {
  $('scrim').classList.toggle('open', sheetOpen || drawerOpen || pinOpen);
}

/* ---------------- Encryption ----------------
   Password -> key with PBKDF2, note content encrypted with AES-GCM (256 bit).
   One password for all locked notes. The key only lives in memory. */

const te = new TextEncoder();
const td = new TextDecoder();

async function deriveKey(password, salt, iterations = KDF_ITERATIONS) {
  const base = await crypto.subtle.importKey('raw', te.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

async function encryptJSON(key, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12));   // new random IV for every save
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(obj)));
  return { iv, data };
}

async function decryptJSON(key, enc) {
  const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: enc.iv }, key, enc.data);
  return JSON.parse(td.decode(buf));
}

// returns the key if the password is right, otherwise null
async function tryPassword(password) {
  const lock = await getOne('meta', 'lock');
  if (!lock) return null;
  const key = await deriveKey(password, lock.salt, lock.iterations || LEGACY_ITERATIONS);
  try {
    await decryptJSON(key, lock.check);   // AES-GCM fails on a wrong key
    return key;
  } catch {
    return null;
  }
}

/* ---------------- Bottom sheet ---------------- */

function showSheet(build, onClose = null) {
  const sh = $('sheet');
  sh.replaceChildren();
  build(sh);
  sheetOnClose = onClose;
  if (sheetOpen) restartAnimation(sh, 'swap');   // content changes inside an open sheet: fade it in
  if (!sheetOpen) {
    sheetOpen = true;
    $('toast').classList.remove('show');         // a toast would cover the sheet
    sh.classList.add('open');
    updateScrim();
    pushLayer(() => {
      sheetOpen = false;
      sh.classList.remove('open');
      updateScrim();
      document.activeElement?.blur();
      const cb = sheetOnClose;
      sheetOnClose = null;
      cb?.();
    });
  }
  sh.scrollTop = 0;
}
const closeSheet = () => (sheetOpen ? back() : Promise.resolve());

function sheetTitle(text) { return el('h3', null, text); }

// items: { icon | dot, label, onClick, danger, accent, checked, sub }
function menuList(items) {
  const box = el('div', 'menu');
  for (const it of items) {
    const b = el('button', 'menu-item' + (it.danger ? ' danger' : '') + (it.accent ? ' accent' : ''));
    b.type = 'button';
    if (it.dot) {
      const d = el('span', 'dot');
      d.style.background = it.dot;
      b.append(d);
    } else {
      b.insertAdjacentHTML('beforeend', icon(it.icon));
    }
    b.append(el('span', null, it.label));
    if (it.sub) b.append(el('span', 'sub', it.sub));
    if (it.checked) b.insertAdjacentHTML('beforeend', icon('check').replace('<svg', '<svg class="check"'));
    b.onclick = it.onClick;
    box.append(b);
  }
  return box;
}

function passwordSheet({ title, text, fields, confirmLabel, isNew, onSubmit }) {
  return new Promise(resolve => {
    let result = null;
    showSheet(sh => {
      const form = el('form', 'pw-form');
      form.append(el('h3', null, title));
      if (text) form.append(el('p', null, text));
      const inputs = fields.map(ph => {
        const i = el('input');
        i.type = 'password';
        i.placeholder = ph;
        i.autocomplete = isNew ? 'new-password' : 'current-password';
        return i;
      });
      const err = el('p', 'error');
      const cancel = el('button', 'secondary', 'Odustani');
      cancel.type = 'button';
      cancel.onclick = () => back();
      const ok = el('button', null, confirmLabel);
      ok.type = 'submit';
      const actions = el('div', 'actions');
      actions.append(cancel, ok);
      form.append(...inputs, err, actions);
      form.onsubmit = async e => {
        e.preventDefault();
        ok.disabled = true;
        err.textContent = '';
        try {
          const r = await onSubmit(inputs.map(i => i.value));
          if (typeof r === 'string') { err.textContent = r; inputs[0].select(); return; }
          result = r;
          await closeSheet();
        } finally {
          ok.disabled = false;
        }
      };
      sh.append(form);
      setTimeout(() => inputs[0].focus(), 60);
    }, () => resolve(result));
  });
}

// Yes/no question in the bottom sheet; resolves true when confirmed
function confirmSheet({ title, text, confirmLabel, danger }) {
  return new Promise(resolve => {
    let ok = false;
    showSheet(sh => {
      const box = el('div', 'pw-form confirm');
      box.append(el('h3', null, title));
      if (text) box.append(el('p', null, text));
      const cancel = el('button', 'secondary', 'Odustani');
      cancel.type = 'button';
      cancel.onclick = () => back();
      const yes = el('button', danger ? 'danger-fill' : null, confirmLabel);
      yes.type = 'button';
      yes.onclick = () => { ok = true; back(); };
      const actions = el('div', 'actions');
      actions.append(cancel, yes);
      box.append(actions);
      sh.append(box);
    }, () => resolve(ok));
  });
}

/* ---------------- PIN dialog (iPhone style) ---------------- */

let pinOpen = false;
let pinStep = null;          // { title, text, onPin(pin) }
let pinValue = '';
let pinBusy = false;
let pinResult = null;

function buildPinPad() {
  const pad = $('pinPad');
  for (const k of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'cancel', '0', 'del']) {
    const b = el('button');
    b.type = 'button';
    if (k === 'cancel') {
      b.className = 'text';
      b.textContent = 'Odustani';
      b.onclick = () => back();
    } else if (k === 'del') {
      b.className = 'text del';
      b.textContent = '⌫';
      b.setAttribute('aria-label', 'Obriši znamenku');
      b.onclick = () => pinInput('del');
    } else {
      b.textContent = k;
      b.dataset.d = k;
      b.onclick = () => pinInput(k);
    }
    pad.append(b);
  }
}

function drawPinDots() {
  const box = $('pinDots');
  box.replaceChildren();
  for (let i = 0; i < PIN_LENGTH; i++) box.append(el('span', i < pinValue.length ? 'on' : ''));
}

function restartAnimation(e, cls) {
  e.classList.remove('shake', 'swap', 'enter', 'enter-back');
  void e.offsetWidth;          // forces the browser to restart the animation
  e.classList.add(cls);
}

function setPinStep(step, error = '') {
  pinStep = step;
  pinValue = '';
  $('pinTitle').textContent = step.title;
  $('pinText').textContent = step.text || '';
  $('pinError').textContent = error;
  drawPinDots();
}

// Shows the dialog; resolves with the value of the last step, or null if cancelled
function openPin(step) {
  return new Promise(resolve => {
    pinResult = null;
    setPinStep(step);
    $('pinCard').classList.remove('shake', 'swap');
    pinOpen = true;
    $('pin').classList.add('open');
    updateScrim();
    document.activeElement?.blur();     // hide the on-screen keyboard
    pushLayer(() => {
      pinOpen = false;
      $('pin').classList.remove('open');
      updateScrim();
      pinValue = '';
      drawPinDots();
      resolve(pinResult);
    });
  });
}

// onPin returns { done: value } | { error } | { next: step } | { next, error }
async function pinInput(d) {
  if (!pinOpen || pinBusy) return;
  if (d === 'del') {
    pinValue = pinValue.slice(0, -1);
    drawPinDots();
    return;
  }
  if (pinValue.length >= PIN_LENGTH) return;
  pinValue += d;
  $('pinError').textContent = '';
  drawPinDots();
  if (pinValue.length < PIN_LENGTH) return;

  pinBusy = true;
  try {
    await new Promise(r => setTimeout(r, 150));   // let the last dot show
    const r = await pinStep.onPin(pinValue);
    if ('done' in r) {
      pinResult = r.done;
      await back();
    } else {
      setPinStep(r.next || pinStep, r.error || '');
      restartAnimation($('pinCard'), r.error ? 'shake' : 'swap');
    }
  } finally {
    pinBusy = false;
  }
}

// New PIN in two steps. Resolves with { key, record }; the caller saves the record.
function setupPin() {
  const first = {
    title: 'Postavi PIN',
    text: `Odaberi PIN od ${PIN_LENGTH} znamenki. Isti PIN vrijedi za sve zaključane bilješke. ` +
          'Ako ga zaboraviš, zaključane bilješke se ne mogu vratiti.',
    onPin: async pin => ({
      next: {
        title: 'Ponovi PIN',
        text: 'Upiši isti PIN još jednom.',
        onPin: async again => {
          if (again !== pin) return { next: first, error: 'PIN-ovi se ne podudaraju. Pokušaj ponovno.' };
          const salt = crypto.getRandomValues(new Uint8Array(16));
          const key = await deriveKey(pin, salt);
          const check = await encryptJSON(key, { ok: true });
          return { done: { key, record: { id: 'lock', kind: 'pin', salt, iterations: KDF_ITERATIONS, check } } };
        },
      },
    }),
  };
  return openPin(first);
}

function askPin(title) {
  return openPin({
    title,
    text: 'Upiši PIN',
    onPin: async pin => {
      const key = await tryPassword(pin);
      return key ? { done: key } : { error: 'Pogrešan PIN' };
    },
  });
}

// Notes locked with the old text password (v2) are re-encrypted with a new PIN
async function migrateToPin() {
  const oldKey = await passwordSheet({
    title: 'Prijelaz na PIN',
    text: 'Zaključavanje sada koristi PIN. Upiši staru lozinku još jednom, a zatim postavi novi PIN.',
    fields: ['Stara lozinka'],
    confirmLabel: 'Dalje',
    onSubmit: async ([pw]) => (await tryPassword(pw)) || 'Pogrešna lozinka.',
  });
  if (!oldKey) return null;
  const pin = await setupPin();
  if (!pin) return null;
  const updated = [];
  for (const n of (await getAll('notes')).filter(x => x.locked))
    updated.push({ ...n, enc: await encryptJSON(pin.key, await decryptJSON(oldKey, n.enc)) });
  // one transaction: either everything switches to the new PIN or nothing does
  await new Promise((res, rej) => {
    const t = db.transaction(['notes', 'meta'], 'readwrite');
    for (const n of updated) t.objectStore('notes').put(n);
    t.objectStore('meta').put(pin.record);
    t.oncomplete = res;
    t.onerror = () => rej(t.error);
  });
  toast('PIN je postavljen');
  return pin.key;
}

// Key for locked notes. allowSetup: create a PIN if none exists yet.
async function getLockKey(title, allowSetup) {
  let lock = await getOne('meta', 'lock');
  if (lock && lock.kind !== 'pin') {
    if ((await getAll('notes')).some(n => n.locked)) return migrateToPin();
    await del('meta', 'lock');           // old password protects nothing, start with a PIN
    lock = null;
  }
  if (lock) return askPin(title);
  if (!allowSetup) return null;
  const pin = await setupPin();
  if (!pin) return null;
  await put('meta', pin.record);
  return pin.key;
}

/* ---------------- Home ---------------- */

function setFilter(f) {
  if (f !== filter) {
    animateList = true;
    // leaving an unlocked "locked folder" forgets its key
    if (openFolderId && f !== openFolderId) closeOpenFolder();
  }
  filter = f;
}

// Croatian plural: 1 bilješka, 2 bilješke, 5 bilješki
function plural(n, one, few, many) {
  const d = n % 10, h = n % 100;
  if (d === 1 && h !== 11) return `${n} ${one}`;
  if (d >= 2 && d <= 4 && (h < 12 || h > 14)) return `${n} ${few}`;
  return `${n} ${many}`;
}
const notesCount = n => plural(n, 'bilješka', 'bilješke', 'bilješki');

// dark or white text, whichever is easier to read on this color
function textOn(hex) {
  const v = parseInt(hex.slice(1), 16);
  const lum = 0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255);
  return lum > 170 ? '#111114' : '#ffffff';
}

// time of the last writing in a folder; the most active folder comes first
function folderActivity(f, notes) {
  let t = f.created || 0;
  for (const n of notes) if (n.folderId === f.id && n.updated > t) t = n.updated;
  return t;
}

async function loadFolders(notes) {
  notes = notes || await getAll('notes');
  const list = await getAll('folders');
  const act = new Map(list.map(f => [f.id, folderActivity(f, notes)]));
  folders = list.sort((a, b) => act.get(b.id) - act.get(a.id) || a.name.localeCompare(b.name, 'hr'));
  return notes;
}

/* An opened locked folder shows its notes readable, like any other folder (v1.6.0).
   They are decrypted only in memory and forgotten as soon as the folder is closed. */
const openedPlain = new Map();     // note id -> { iv, html, body }

function closeOpenFolder() {
  openFolderId = null;
  folderKey = null;
  for (const id of openedPlain.keys()) { thumbCache.delete(id); wordCache.delete(id); }
  openedPlain.clear();
}

// display copies of the notes: locked notes of the opened folder get their text (shown: true)
async function withOpenedText(notes) {
  if (!openFolderId || !folderKey) return notes;
  const key = folderKey;
  return Promise.all(notes.map(async n => {
    if (!n.locked || n.folderId !== openFolderId || !n.enc) return n;
    const iv = toB64(new Uint8Array(n.enc.iv));       // a new IV on every save: same IV = same content
    let c = openedPlain.get(n.id);
    if (!c || c.iv !== iv) {
      try {
        const d = await decryptJSON(key, n.enc);
        c = { iv, html: d.html || '', body: d.body || '' };
      } catch { return n; }
      if (key !== folderKey) return n;               // the folder was closed meanwhile
      openedPlain.set(n.id, c);
      thumbCache.delete(n.id);
      wordCache.delete(n.id);
    }
    return { ...n, html: c.html, body: c.body, images: countImages(c.html), shown: true };
  }));
}

// notes of a locked folder stay hidden (also in "Sve" and in search) until the folder is opened with the PIN
const folderHidden = id => {
  const f = id && folderById(id);
  return !!(f && f.locked && openFolderId !== f.id);
};

// switch to home, all or a folder; a locked folder asks for the PIN first
async function selectFilter(id) {
  const f = folderById(id);
  if (f && f.locked && openFolderId !== id) {
    const key = await getLockKey(`Mapa „${f.name}”`, false);
    if (!key) return false;
    setFilter(id);
    openFolderId = id;
    folderKey = key;
    return true;
  }
  setFilter(id);
  return true;
}
const goTo = async id => { if (await selectFilter(id)) render(); };

function renderHeader() {
  const f = folderById(filter);
  const h = $('homeTitle');
  h.textContent = f ? f.name : filter === 'all' ? 'Sve bilješke' : 'Bilješke';
  if (f?.locked) h.insertAdjacentHTML('beforeend', `<span class="lock-ic">${icon('unlock')}</span>`);
  const next = viewMode === 'grid' ? 'list' : 'grid';
  $('viewBtn').innerHTML = icon(next);
  $('viewBtn').setAttribute('aria-label', next === 'grid' ? 'Prikaz mreže' : 'Prikaz popisa');
  $('folderMenuBtn').hidden = !f;
  renderTabs();
}

function renderTabs() {
  const box = $('tabs');
  const scroll = box.scrollLeft;
  box.replaceChildren();
  const tab = (id, label) => {
    const b = el('button', 'tab' + (filter === id ? ' active' : ''));
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.onclick = () => goTo(id);
    box.append(b);
    return b;
  };
  const home = tab('home', 'Bilješke izvan mapa');
  home.classList.add('home');
  home.innerHTML = icon('home');
  for (const f of folders) {
    const b = tab(f.id, 'Mapa ' + f.name);
    b.style.setProperty('--tab-color', fcol(f.color));
    b.style.setProperty('--tab-fg', textOn(f.color));
    const d = el('span', 'dot');
    d.style.background = fcol(f.color);
    b.append(d, el('span', 'label', f.name));
    if (f.locked) b.insertAdjacentHTML('beforeend', `<span class="mini">${icon(openFolderId === f.id ? 'unlock' : 'lock')}</span>`);
  }
  const all = tab('all', 'Sve bilješke');      // last, pushed to the right edge
  all.classList.add('all');
  all.textContent = 'Sve';
  box.scrollLeft = scroll;
  const active = box.querySelector('.active');
  // a newly chosen tab gets a small "pop" (not on every re-render)
  if (active && renderTabs.last !== filter) active.classList.add('pop');
  renderTabs.last = filter;
  if (active) {
    // scroll the active tab into view inside the row only (not the whole page)
    const l = active.offsetLeft - 10, r = active.offsetLeft + active.offsetWidth + 34 - box.clientWidth;
    if (box.scrollLeft > l) box.scrollLeft = l;
    else if (box.scrollLeft < r) box.scrollLeft = r;
  }
}

let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
  const all = await loadFolders();
  if (seq !== renderSeq) return;       // a newer render started meanwhile
  if (filter !== 'all' && filter !== 'home' && (!folderById(filter) || folderHidden(filter))) setFilter('home');
  renderHeader();

  let notes = await withOpenedText(all.filter(n => !folderHidden(n.folderId)));
  if (seq !== renderSeq) return;
  const q = searchOpen ? query.trim() : '';
  let scores = null;
  if (q) {                                    // search covers all folders
    scores = searchNotes(notes, q);
    notes = notes.filter(n => scores.has(n.id));
    notes.sort((a, b) => scores.get(b.id) - scores.get(a.id) || b.updated - a.updated);
  } else {
    if (filter === 'home') notes = notes.filter(n => !n.folderId);
    else if (filter !== 'all') notes = notes.filter(n => n.folderId === filter);
    // pinned notes first, then the last edited on top
    notes.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || b.updated - a.updated);
  }

  visibleNotes = notes;
  const list = $('list');
  list.className = 'list mode-' + viewMode + (selecting ? ' selecting' : '');
  if (selecting) updateSelectionUI();
  list.replaceChildren();
  const anim = animateList;
  animateList = false;
  if (!notes.length) {
    const msg = q ? 'Ništa nije pronađeno.'
      : searchOpen ? 'Upiši pojam za pretragu.'
      : filter === 'home' ? 'Nema bilješki izvan mapa. Dodaj novu tipkom +'
      : filter === 'all' ? 'Još nema bilješki. Dodaj prvu tipkom +'
      : 'Ova mapa je prazna. Dodaj bilješku tipkom +';
    list.append(el('p', 'empty', msg));
    return;
  }
  const showFolder = filter === 'all' || !!q;
  notes.forEach((n, i) => {
    const card = viewMode === 'grid' ? gridCard(n, showFolder) : listCard(n, showFolder);
    if (anim && i < 14) {          // only the first cards, the rest are below the screen anyway
      card.classList.add('anim');
      card.style.setProperty('--i', i);
    }
    list.append(card);
  });
}

// small pushpin in front of the title of a pinned note
function pinMark() {
  const s = el('span', 'pin-mark');
  s.innerHTML = icon('pin');
  s.setAttribute('aria-label', 'Prikvačeno');
  return s;
}

function moreButton(n) {
  const b = el('button', 'icon-btn more');
  b.type = 'button';
  b.innerHTML = icon('dots');
  b.setAttribute('aria-label', 'Više opcija');
  b.onclick = e => { e.stopPropagation(); openNoteMenu(n); };
  return b;
}

function metaLine(n, f, showFolder, withDot) {
  const m = el('div', 'meta');
  const date = el('span', null, formatDate(createdOf(n)));
  if (f && withDot) {
    const d = el('span', 'dot');
    d.style.background = fcol(f.color);
    date.prepend(d);
  }
  m.append(date);
  if (f && showFolder) m.append(el('span', null, f.name));
  if (n.images) m.append(el('span', null, n.images === 1 ? '1 slika' : n.images + ' slike'));
  return m;
}

function noteCard(n) {
  const card = el('article', 'note');
  card.dataset.id = n.id;
  const f = folderById(n.folderId);
  if (f) {
    card.classList.add('in-folder');
    card.style.setProperty('--fc', fcol(f.color));
  }
  if (selected.has(n.id)) card.classList.add('sel');
  if (n.pinned) card.classList.add('pinned');
  const check = el('span', 'sel-check');
  check.innerHTML = icon('check');
  card.append(check);
  card.onclick = () => (selecting ? toggleSelected(n.id) : openNote(n));
  return [card, f];
}

function listCard(n, showFolder) {
  const [card, f] = noteCard(n);
  const t = el('b', null, n.title || 'Bez naslova');
  if (n.pinned) t.prepend(pinMark());
  card.append(t);
  if (n.locked && !n.shown) {
    const p = el('div', 'preview locked');
    p.innerHTML = icon('lock');
    p.append('Zaključano');
    card.append(p);
  } else {
    const text = (n.body || '').slice(0, 400).replace(/\s+/g, ' ').trim().slice(0, 160);
    if (text) card.append(el('div', 'preview', text));
  }
  card.append(metaLine(n, f, showFolder, false), moreButton(n));
  return card;
}

// A thumbnail only shows the start of a note: keep just that part, cleaned once and
// remembered until the note changes (cleaning a whole note with photos on every render is slow)
const thumbCache = new Map();
function thumbHtml(n) {
  const c = thumbCache.get(n.id);
  if (c && c.u === n.updated) return c;
  const box = document.createElement('div');
  box.innerHTML = sanitize(noteHtml(n));
  let chars = 0, blocks = 0, imgs = 0;
  for (const node of [...box.childNodes]) {
    if (chars > 600 || blocks >= 14 || imgs >= 1) { node.remove(); continue; }
    chars += node.textContent.length;
    blocks++;
    if (node.nodeType === Node.ELEMENT_NODE) imgs += node.matches('img') ? 1 : node.querySelectorAll('img').length;
  }
  for (const img of box.querySelectorAll('img')) { img.loading = 'lazy'; img.decoding = 'async'; }
  const v = { u: n.updated, html: box.innerHTML, empty: !box.textContent.trim() && !box.querySelector('img') };
  thumbCache.set(n.id, v);
  return v;
}

const fillThumb = th => {
  const n = th._note;
  if (!n) return;
  th._note = null;
  thumbObserver.unobserve(th);
  const t = thumbHtml(n);
  th.innerHTML = t.html;
  if (t.empty) th.classList.add('empty-thumb');
};
const thumbObserver = new IntersectionObserver(entries => {
  for (const e of entries) if (e.isIntersecting) fillThumb(e.target);
}, { rootMargin: '800px 0px' });

function gridCard(n, showFolder) {
  const [card, f] = noteCard(n);
  const th = el('div', 'thumb rich');
  if (n.locked && !n.shown) {
    th.classList.add('locked');
    th.innerHTML = icon('lock');
  } else {
    // the size of a thumbnail is fixed, so its content can be filled in only when it comes near the screen
    th._note = n;
    thumbObserver.observe(th);
  }
  const name = el('div', 'name', n.title || 'Bez naslova');
  if (n.pinned) name.prepend(pinMark());
  card.append(th, name, metaLine(n, f, showFolder, true), moreButton(n));
  return card;
}

/* ---------------- Selecting notes (long press) ----------------
   Long press on a card starts the selection; taps then add or remove notes.
   ⋮ offers delete, move, export and lock for all selected notes. */

let selecting = false;
const selected = new Set();
let visibleNotes = [];           // notes currently on the screen, for "Odaberi sve"

function enterSelection(id) {
  if (selecting) { toggleSelected(id); return; }
  selecting = true;
  selected.clear();
  selected.add(id);
  navigator.vibrate?.(12);         // short buzz, like other apps
  updateSelectionUI();
  pushLayer(() => {                // back gesture or ✕ ends the selection
    selecting = false;
    selected.clear();
    updateSelectionUI();
  });
}

function toggleSelected(id) {
  if (selected.has(id)) selected.delete(id); else selected.add(id);
  updateSelectionUI();
}

const exitSelection = () => (selecting ? back() : Promise.resolve());

function updateSelectionUI() {
  $('appbarSelect').hidden = !selecting;
  $('appbarMain').hidden = selecting || searchOpen;
  $('appbarSearch').hidden = selecting || !searchOpen;
  $('tabsRow').hidden = selecting || searchOpen;
  $('newBtn').hidden = selecting;
  $('list').classList.toggle('selecting', selecting);
  for (const c of $('list').querySelectorAll('.note')) c.classList.toggle('sel', selected.has(c.dataset.id));
  $('selCount').textContent = 'Odabrano: ' + selected.size;
  const all = visibleNotes.length > 0 && visibleNotes.every(n => selected.has(n.id));
  $('selAll').textContent = all ? 'Poništi sve' : 'Odaberi sve';
}

function selectAll() {
  const all = visibleNotes.every(n => selected.has(n.id));
  for (const n of visibleNotes) if (all) selected.delete(n.id); else selected.add(n.id);
  updateSelectionUI();
}

async function openSelectionMenu() {
  if (!selected.size) { toast('Najprije odaberi bilješke'); return; }
  const list = (await Promise.all([...selected].map(id => getOne('notes', id)))).filter(Boolean);
  showSheet(sh => {
    sh.append(sheetTitle('Odabrano: ' + notesCount(list.length)));
    const allPinned = list.every(n => n.pinned);
    const items = [
      { icon: allPinned ? 'unpin' : 'pin', label: allPinned ? 'Otkvači' : 'Prikvači na vrh', onClick: () => pinNotes(list, !allPinned, exitSelection) },
      { icon: 'folder', label: 'Premjesti u mapu', onClick: () => openMoveSheet(list, exitSelection) },
      { icon: 'download', label: 'Izvezi', onClick: () => openExportSheet({ ids: new Set(list.map(n => n.id)), done: exitSelection }) },
    ];
    if (list.some(n => !n.locked)) items.push({ icon: 'lock', label: 'Zaključaj', onClick: () => lockNotes(list) });
    items.push({ icon: 'trash', label: 'Obriši', danger: true, onClick: () => deleteNotes(list) });
    sh.append(menuList(items));
  });
}

/* ---------------- Pinned notes (v1.6.0) ----------------
   A pinned note stays at the top of its folder (and of "Bilješke" / "Sve"), above the others.
   Pinning does not change "last edited", so the order inside the pinned group stays natural. */

async function pinNotes(list, on, done) {
  await closeSheet();
  const records = [];
  for (const n of list) {
    const fresh = await getOne('notes', n.id);
    if (!fresh || !!fresh.pinned === on) continue;
    const r = { ...fresh };
    if (on) r.pinned = true; else delete r.pinned;
    records.push(r);
  }
  await runTransaction(['notes'], t => { for (const r of records) t.objectStore('notes').put(r); });
  await done?.();
  toast(on ? (list.length > 1 ? 'Prikvačeno: ' + notesCount(list.length) : 'Prikvačeno na vrh')
    : (list.length > 1 ? 'Otkvačeno: ' + notesCount(list.length) : 'Otkvačeno'));
  await render();
  // the moved cards light up briefly, so it is clear where they went
  for (const r of records) {
    const card = $('list').querySelector(`.note[data-id="${CSS.escape(r.id)}"]`);
    if (!card) continue;
    card.classList.add('flash');
    setTimeout(() => card.classList.remove('flash'), 1300);
  }
}

async function lockNotes(list) {
  await closeSheet();
  const key = await getLockKey('Zaključaj bilješke', true);
  if (!key) return;
  const records = [];
  for (const n of list) {
    const fresh = await getOne('notes', n.id);
    if (!fresh || fresh.locked) continue;      // already locked ones stay as they are
    const enc = await encryptJSON(key, { html: noteHtml(fresh), body: fresh.body || '' });
    records.push({ ...fresh, html: '', body: '', images: 0, locked: true, enc });
  }
  await runTransaction(['notes'], t => { for (const r of records) t.objectStore('notes').put(r); });
  await exitSelection();
  toast('Zaključano: ' + notesCount(records.length));
  render();
}

async function deleteNotes(list) {
  const ok = await confirmSheet({
    title: `Obrisati ${notesCount(list.length)}?`,
    text: list.length === 1 ? 'Odabrana bilješka bit će trajno obrisana.' : 'Odabrane bilješke bit će trajno obrisane.',
    confirmLabel: 'Obriši',
    danger: true,
  });
  if (!ok) return;
  await runTransaction(['notes'], t => { for (const n of list) t.objectStore('notes').delete(n.id); });
  for (const c of $('list').querySelectorAll('.note.sel')) c.classList.add('leaving');
  await new Promise(r => setTimeout(r, 200));
  await exitSelection();
  toast('Obrisano: ' + notesCount(list.length));
  render();
}

// long press detection on the cards
let pressTimer = null;
let pressStart = null;
let pressFired = false;
const LONG_PRESS_MS = 480;
{
  const list = $('list');
  list.addEventListener('pointerdown', e => {
    const card = e.target.closest('.note');
    pressFired = false;
    if (!card || e.target.closest('.more')) return;
    pressStart = { x: e.clientX, y: e.clientY };
    clearTimeout(pressTimer);
    pressTimer = setTimeout(() => { pressFired = true; enterSelection(card.dataset.id); }, LONG_PRESS_MS);
  });
  list.addEventListener('pointermove', e => {
    // finger moved (scrolling): not a long press
    if (pressStart && Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) > 10) clearTimeout(pressTimer);
  });
  for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) list.addEventListener(ev, () => clearTimeout(pressTimer));
  window.addEventListener('scroll', () => clearTimeout(pressTimer), { passive: true });
  // on phones the system may report the long press as "contextmenu" (sometimes before our timer)
  list.addEventListener('contextmenu', e => {
    const card = e.target.closest('.note');
    if (!card) return;
    e.preventDefault();
    if (pressFired || e.target.closest('.more')) return;
    clearTimeout(pressTimer);
    pressFired = true;
    enterSelection(card.dataset.id);
  });
  // the tap that ends a long press must not open the note
  list.addEventListener('click', e => {
    if (!pressFired) return;
    pressFired = false;
    e.stopPropagation();
    e.preventDefault();
  }, true);
}

/* ---------------- Search that forgives typos ----------------
   "promijena" finds "promjena", "biljske" finds "bilješke". Every word of the query
   must match a word of the note: exactly, as a part of it, or with 1–2 wrong letters. */

const words = s => norm(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

// edit distance (insert, delete, change, swap two letters); gives up above `max`
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev2 = null, prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (prev2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1);
      cur.push(v);
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > max) return max + 1;
    prev2 = prev;
    prev = cur;
  }
  return prev[b.length];
}

const allowedTypos = len => (len >= 8 ? 2 : len >= 4 ? 1 : 0);

// how well one query word matches one word of the note (0 = not at all)
function wordScore(q, w) {
  if (w === q) return 4;
  if (w.startsWith(q)) return 3;
  if (w.includes(q)) return 2;
  const max = allowedTypos(q.length);
  if (!max) return 0;
  if (editDistance(q, w, max) <= max) return 1.5;
  // the word is still being typed: compare with the beginning of the note's word
  if (w.length > q.length && editDistance(q, w.slice(0, q.length), max) <= max) return 1;
  return 0;
}

// returns Map id -> score for notes that match
// words of each note, split once and kept until the note changes (search runs on every key press)
const wordCache = new Map();
function noteWords(n) {
  const c = wordCache.get(n.id);
  const hidden = !!n.locked && !n.shown;
  if (c && c.u === n.updated && c.l === hidden) return c;
  const v = { u: n.updated, l: hidden, title: [...new Set(words(n.title))],
    body: hidden ? [] : [...new Set(words(n.body))], ntitle: norm(n.title) };
  wordCache.set(n.id, v);
  return v;
}

function searchNotes(notes, query) {
  const qWords = words(query);
  const phrase = norm(query);
  const res = new Map();
  if (!qWords.length) return res;
  // the same word appears in many notes: score each (query word, note word) pair only once
  const memo = qWords.map(() => new Map());
  const score = (qi, w) => {
    const m = memo[qi];
    let v = m.get(w);
    if (v === undefined) { v = wordScore(qWords[qi], w); m.set(w, v); }
    return v;
  };
  for (const n of notes) {
    const nw = noteWords(n);
    const titleW = nw.title, bodyW = nw.body;
    let total = 0;
    for (let qi = 0; qi < qWords.length; qi++) {
      let best = 0;
      for (const w of titleW) best = Math.max(best, score(qi, w) * 2);   // title counts double
      if (best < 8) for (const w of bodyW) { best = Math.max(best, score(qi, w)); if (best >= 4) break; }
      if (!best) { total = 0; break; }
      total += best;
    }
    if (!total) continue;
    if (nw.ntitle.includes(phrase)) total += 6;
    res.set(n.id, total);
  }
  return res;
}

/* ---------------- Drawer (☰) ---------------- */

async function openDrawer() {
  const notes = await loadFolders();
  const count = id => notes.filter(n => (n.folderId || null) === id).length;
  const box = $('drawerList');
  box.replaceChildren();

  const row = (active, extraCls) => el('div', 'folder-row' + (active ? ' active' : '') + (extraCls ? ' ' + extraCls : ''));
  const pickBtn = (lead, label, cnt, onClick) => {
    const b = el('button', 'pick');
    b.type = 'button';
    if (typeof lead === 'string') b.innerHTML = icon(lead); else b.append(lead);
    b.append(el('span', 'label', label));
    if (cnt != null) b.append(el('span', 'count', String(cnt)));
    b.onclick = onClick;
    return b;
  };
  const closeThen = fn => async () => { await back(); fn(); };

  const home = row(filter === 'home');
  home.append(pickBtn('home', 'Bilješke', count(null), closeThen(() => goTo('home'))));
  const all = row(filter === 'all');
  all.append(pickBtn('notes', 'Sve bilješke', notes.filter(n => !folderHidden(n.folderId)).length, closeThen(() => goTo('all'))));
  box.append(home, all);

  if (folders.length) box.append(el('h4', 'drawer-sub', 'Mape'));
  for (const f of folders) {
    const r = row(filter === f.id);
    const d = el('span', 'dot');
    d.style.background = fcol(f.color);
    const pick = pickBtn(d, f.name, count(f.id), closeThen(() => goTo(f.id)));
    if (f.locked) pick.querySelector('.label').insertAdjacentHTML('afterend', `<span class="mini">${icon('lock')}</span>`);
    r.append(pick);
    const edit = el('button', 'icon-btn');
    edit.type = 'button';
    edit.innerHTML = icon('edit');
    edit.setAttribute('aria-label', 'Uredi mapu ' + f.name);
    edit.onclick = closeThen(async () => { if (await folderSheet(f)) render(); });
    r.append(edit);
    box.append(r);
  }
  const add = row(false, 'add');
  add.append(pickBtn('plus', 'Nova mapa', null, closeThen(createFolder)));
  box.append(add);

  box.append(el('h4', 'drawer-sub', 'Aplikacija'));
  const set = row(false);
  set.append(pickBtn('settings', 'Postavke', null, closeThen(openSettings)));
  const cloudRow = row(false);
  cloudRow.append(pickBtn('cloud', 'Google Drive', null, closeThen(openCloudSheet)));
  const cs = el('span', 'count sync-status', syncStatusText());
  cloudRow.querySelector('.pick').append(cs);
  if (cloud?.needsLogin || syncState.lockConflict || syncStatus === 'error') cs.classList.add('warn');
  const last = Number(loadPref('lastBackup', 0));
  const exp = row(false);
  exp.append(pickBtn('download', 'Izvezi kopiju', null, closeThen(() => openExportSheet())));
  exp.querySelector('.pick').append(el('span', 'count', last ? formatDay(last) : 'nikad'));
  const imp = row(false);
  imp.append(pickBtn('upload', 'Uvezi', null, closeThen(openImportSheet)));
  box.append(set, cloudRow, exp, imp, el('p', 'version', 'Bilješke · verzija ' + APP_VERSION));

  drawerOpen = true;
  $('drawer').classList.add('open');
  updateScrim();
  pushLayer(() => {
    drawerOpen = false;
    $('drawer').classList.remove('open');
    updateScrim();
  });
}

/* ---------------- Settings ---------------- */

function openSettings() {
  showSheet(sh => {
    sh.append(sheetTitle('Postavke'));
    const group = label => {
      const g = el('div', 'set-group');
      g.append(el('div', 'set-label', label));
      sh.append(g);
      return g;
    };
    // segmented control: options [value, label, class]
    const seg = (label, key, options, after) => {
      const box = el('div', 'seg');
      for (const [v, text, cls] of options) {
        const b = el('button', (settings[key] === v ? 'sel ' : '') + (cls || ''), text);
        b.type = 'button';
        b.onclick = () => {
          setSetting(key, v);
          for (const x of box.children) x.classList.toggle('sel', x === b);
          after?.();
        };
        box.append(b);
      }
      group(label).append(box);
    };
    seg('Tema', 'theme', [['system', 'Sustav'], ['light', 'Svijetla'], ['dark', 'Tamna']]);

    const acc = el('div', 'accents');
    for (const [v, color, name] of ACCENTS) {
      const b = el('button', 'sw' + (settings.accent === v ? ' sel' : ''));
      b.type = 'button';
      b.style.background = color;
      b.setAttribute('aria-label', name);
      b.onclick = () => {
        setSetting('accent', v);
        for (const x of acc.children) x.classList.toggle('sel', x === b);
      };
      acc.append(b);
    }
    group('Boja naglaska').append(acc);

    seg('Font', 'font', [['dm', 'DM Sans', 'f-dm'], ['serif', 'Serif', 'f-serif'], ['system', 'Sustavski', 'f-system']]);
    seg('Veličina teksta', 'size', [['m', 'Normalna'], ['l', 'Veća'], ['xl', 'Najveća']]);
  });
}

/* ---------------- Folders ---------------- */

// Name and color of a folder in the bottom sheet. Resolves with the saved folder, or null.
function folderSheet(f) {
  return new Promise(resolve => {
    let saved = null;
    let wantDelete = false;
    const cur = f ? { ...f } : { id: crypto.randomUUID(), name: '', color: COLORS[5], created: Date.now() };
    showSheet(sh => {
      const form = el('form', 'pw-form');
      form.append(el('h3', null, f ? 'Uredi mapu' : 'Nova mapa'));
      const name = el('input');
      name.placeholder = 'Ime mape';
      name.maxLength = 40;
      name.autocomplete = 'off';
      name.value = cur.name;
      const sw = el('div', 'swatches');
      const draw = () => {
        sw.replaceChildren();
        for (const c of COLORS) {
          const b = el('button', 'sw' + (c === cur.color ? ' sel' : ''));
          b.type = 'button';
          b.style.background = c;
          if (c === WHITE) b.classList.add('white');
          b.setAttribute('aria-label', PALETTE.find(p => p[2] === c)?.[1] || 'Boja');
          b.onclick = () => { cur.color = c; draw(); };
          sw.append(b);
        }
      };
      draw();
      const err = el('p', 'error');
      const cancel = el('button', 'secondary', 'Odustani');
      cancel.type = 'button';
      cancel.onclick = () => back();
      const ok = el('button', null, f ? 'Spremi' : 'Napravi mapu');
      ok.type = 'submit';
      const actions = el('div', 'actions');
      actions.append(cancel, ok);
      form.onsubmit = async e => {
        e.preventDefault();
        cur.name = name.value.trim();
        if (!cur.name) { err.textContent = 'Upiši ime mape.'; name.focus(); return; }
        await put('folders', cur);
        saved = cur;
        await closeSheet();
      };
      form.append(name, sw, err, actions);
      if (f) {
        // red bubble under the buttons, as wide as both of them together
        const delBtn = el('button', 'danger-fill wide-btn');
        delBtn.type = 'button';
        delBtn.innerHTML = icon('trash');
        delBtn.append('Obriši mapu');
        delBtn.onclick = () => { wantDelete = true; back(); };
        form.append(delBtn);
      }
      sh.append(form);
      if (!f) setTimeout(() => name.focus(), 80);
    }, () => {
      resolve(saved);
      if (wantDelete) deleteFolder(f);      // asks for confirmation in the next sheet
    });
  });
}

async function createFolder() {
  const f = await folderSheet();
  if (!f) return;
  setFilter(f.id);
  toast(`Mapa „${f.name}” je napravljena`);
  render();
}

// all folders as tiles: easier than scrolling the tabs when there are many
async function openAllFolders() {
  const notes = await loadFolders();
  showSheet(sh => {
    sh.append(sheetTitle('Mape'));
    const grid = el('div', 'folder-grid');
    let i = 0;
    const tile = (color, iconName, name, sub, active, onClick) => {
      const b = el('button', 'folder-tile' + (active ? ' active' : ''));
      b.type = 'button';
      b.style.setProperty('--fc', color);
      b.style.setProperty('--i', i++);
      const ic = el('span', 'ft-icon');
      ic.innerHTML = icon(iconName);
      b.append(ic, el('span', 'ft-name', name));
      if (sub) b.append(el('span', 'ft-count', sub));
      b.onclick = onClick;
      grid.append(b);
      return b;
    };
    const open = id => async () => { await closeSheet(); goTo(id); };
    tile('var(--accent)', 'home', 'Bilješke', notesCount(notes.filter(n => !n.folderId).length), filter === 'home', open('home'));
    tile('var(--muted)', 'notes', 'Sve bilješke', notesCount(notes.filter(n => !folderHidden(n.folderId)).length), filter === 'all', open('all'));
    for (const f of folders) {
      const t = tile(fcol(f.color), 'folder', f.name, notesCount(notes.filter(n => n.folderId === f.id).length), filter === f.id, open(f.id));
      if (f.locked) t.querySelector('.ft-icon').insertAdjacentHTML('beforeend', icon('lock'));
    }
    const add = tile('var(--accent)', 'plus', 'Nova mapa', null, false, createFolder);
    add.classList.add('add');
    sh.append(grid);
  });
}

// ⋮ in the app bar while a folder is open
function openFolderMenu() {
  const f = folderById(filter);
  if (!f) return;
  showSheet(sh => {
    sh.append(sheetTitle(f.name));
    sh.append(menuList([
      { icon: 'palette', label: 'Uredi izgled (ime i boja)', onClick: async () => { if (await folderSheet(f)) render(); } },
      f.locked
        ? { icon: 'unlock', label: 'Otključaj mapu', onClick: () => unlockFolder(f) }
        : { icon: 'lock', label: 'Zaključaj mapu', onClick: () => lockFolder(f) },
      { icon: 'download', label: 'Izvezi mapu', onClick: () => openExportSheet({ folder: f }) },
      { icon: 'trash', label: 'Obriši mapu', danger: true, onClick: () => deleteFolder(f) },
    ]));
  });
}

function runTransaction(stores, fill) {
  return new Promise((res, rej) => {
    const t = db.transaction(stores, 'readwrite');
    fill(t);
    t.oncomplete = () => { syncSoon(); res(); };
    t.onerror = () => rej(t.error);
  });
}

async function lockFolder(f) {
  const ok = await confirmSheet({
    title: 'Zaključati mapu?',
    text: `Za otvaranje mape „${f.name}” trebat će PIN. Bilješke u njoj se šifriraju i ne vide se u „Sve” ni u pretrazi dok je mapa zaključana.`,
    confirmLabel: 'Zaključaj',
  });
  if (!ok) return;
  const key = await getLockKey('Zaključaj mapu', true);
  if (!key) return;
  const updated = [];
  for (const n of (await getAll('notes')).filter(x => x.folderId === f.id && !x.locked)) {
    const enc = await encryptJSON(key, { html: noteHtml(n), body: n.body || '' });
    updated.push({ ...n, html: '', body: '', images: 0, locked: true, lockedByFolder: true, enc });
  }
  // one transaction: the folder and all its notes are locked together
  await runTransaction(['notes', 'folders'], t => {
    for (const n of updated) t.objectStore('notes').put(n);
    t.objectStore('folders').put({ ...f, locked: true });
  });
  openFolderId = f.id;              // stays open until you leave it
  folderKey = key;
  toast('Mapa je zaključana');
  render();
}

async function unlockFolder(f) {
  await closeSheet();
  const key = await getLockKey('Otključaj mapu', false);
  if (!key) return;
  const updated = [];
  for (const n of (await getAll('notes')).filter(x => x.folderId === f.id && x.lockedByFolder)) {
    const data = await decryptJSON(key, n.enc);
    const plain = { ...n, html: data.html, body: data.body, images: countImages(data.html) };
    delete plain.locked; delete plain.enc; delete plain.lockedByFolder;
    updated.push(plain);
  }
  const folder = { ...f };
  delete folder.locked;
  await runTransaction(['notes', 'folders'], t => {
    for (const n of updated) t.objectStore('notes').put(n);
    t.objectStore('folders').put(folder);
  });
  closeOpenFolder();
  toast('Mapa je otključana');
  render();
}

// deletes the folder together with all its notes
async function deleteFolder(f) {
  const count = (await getAll('notes')).filter(n => n.folderId === f.id).length;
  const ok = await confirmSheet({
    title: 'Obrisati mapu?',
    text: count
      ? `Mapa „${f.name}” i ${notesCount(count)} u njoj bit će trajno obrisane. To se ne može vratiti.`
      : `Mapa „${f.name}” je prazna i bit će obrisana.`,
    confirmLabel: count ? `Obriši mapu i ${notesCount(count)}` : 'Obriši mapu',
    danger: true,
  });
  if (!ok) return;
  // a locked folder can only be deleted with the PIN (unless it is open right now)
  if (f.locked && count && openFolderId !== f.id && !(await getLockKey(`Obriši mapu „${f.name}”`, false))) return;
  const notes = (await getAll('notes')).filter(n => n.folderId === f.id);
  await runTransaction(['notes', 'folders'], t => {
    for (const n of notes) t.objectStore('notes').delete(n.id);
    t.objectStore('folders').delete(f.id);
  });
  setFilter('home');
  toast(count ? `Obrisano: mapa i ${notesCount(count)}` : 'Mapa je obrisana');
  render();
}

/* ---------------- Note menu (⋮) ---------------- */

// key for a locked note: no PIN needed inside an already opened locked folder
function keyFor(n, title) {
  if (folderKey && n.folderId && n.folderId === openFolderId) return Promise.resolve(folderKey);
  return getLockKey(title, false);
}

function openNoteMenu(n) {
  const inLockedFolder = !!folderById(n.folderId)?.locked;
  showSheet(sh => {
    sh.append(sheetTitle(n.title || 'Bez naslova'));
    const items = [
      n.pinned
        ? { icon: 'unpin', label: 'Otkvači', onClick: () => pinNotes([n], false) }
        : { icon: 'pin', label: 'Prikvači na vrh', onClick: () => pinNotes([n], true) },
      { icon: 'folder', label: 'Premjesti u mapu', onClick: () => openMoveSheet([n]) },
    ];
    if (navigator.share) items.push({ icon: 'share', label: 'Podijeli', onClick: () => shareNote(n) });
    items.push({ icon: 'copy', label: 'Kopiraj tekst', onClick: () => copyNote(n) });
    if (!n.locked) items.push({ icon: 'lock', label: 'Zaključaj', onClick: () => lockNote(n) });
    else if (!inLockedFolder) items.push({ icon: 'unlock', label: 'Otključaj', onClick: () => unlockNote(n) });
    items.push({ icon: 'trash', label: 'Obriši', danger: true, onClick: () => deleteNote(n) });
    sh.append(menuList(items));
  });
}

// list: one or more notes (from the ⋮ menu or the selection mode)
function openMoveSheet(list, done) {
  const one = list.length === 1 ? list[0] : null;
  showSheet(sh => {
    sh.append(sheetTitle(one ? 'Premjesti u mapu' : `Premjesti ${notesCount(list.length)}`));
    const go = f => moveNotes(list, f, done);
    const items = [{ icon: 'notes', label: 'Bez mape', checked: one && !one.folderId, onClick: () => go(null) }];
    for (const f of folders)
      items.push({ dot: fcol(f.color), label: f.name, sub: f.locked ? 'zaključana' : '', checked: one && one.folderId === f.id, onClick: () => go(f) });
    items.push({
      icon: 'plus', label: 'Premjesti u novu mapu…', accent: true,
      onClick: async () => { const f = await folderSheet(); if (f) await go(f); },
    });
    sh.append(menuList(items));
  });
}

async function moveNotes(list, f, done) {
  await closeSheet();
  const fresh = (await Promise.all(list.map(n => getOne('notes', n.id)))).filter(Boolean);
  if (!fresh.length) return;
  // notes going into a locked folder are encrypted; notes locked only by their folder are unlocked when they leave it
  const toLock = fresh.filter(n => f?.locked && !n.locked);
  const toUnlock = fresh.filter(n => n.lockedByFolder && !f?.locked);
  let key = null;
  if (toLock.length || toUnlock.length) {
    key = await keyFor({ folderId: toLock.length ? f.id : toUnlock[0].folderId },
      toLock.length ? 'Premjesti u zaključanu mapu' : 'Premjesti iz zaključane mape');
    if (!key) return;
  }
  const records = [];
  for (const n of fresh) {
    let r = { ...n, folderId: f ? f.id : null };
    if (toLock.includes(n)) {
      const enc = await encryptJSON(key, { html: noteHtml(n), body: n.body || '' });
      r = { ...r, html: '', body: '', images: 0, locked: true, lockedByFolder: true, enc };
    } else if (toUnlock.includes(n)) {
      const data = await decryptJSON(key, n.enc);
      r = { ...r, html: data.html, body: data.body, images: countImages(data.html) };
      delete r.locked; delete r.enc; delete r.lockedByFolder;
    }
    records.push(r);
  }
  await runTransaction(['notes'], t => { for (const r of records) t.objectStore('notes').put(r); });
  await done?.();
  toast(records.length > 1 ? `Premješteno: ${notesCount(records.length)}`
    : f ? `Premješteno u „${f.name}”` : 'Uklonjeno iz mape');
  render();
}

// plain text of a note, asks for the PIN if it is locked
async function noteText(n, why) {
  let fresh = await getOne('notes', n.id);
  if (!fresh) return null;
  let body = fresh.body || '';
  if (fresh.locked) {
    await closeSheet();
    const key = await keyFor(fresh, why);
    if (!key) return null;
    fresh = await getOne('notes', n.id);
    body = (await decryptJSON(key, fresh.enc)).body;
  }
  return { title: fresh.title || '', text: (fresh.title ? fresh.title + '\n\n' : '') + body };
}

async function shareNote(n) {
  const t = await noteText(n, 'Otključaj za dijeljenje');
  if (!t) return;
  try {
    await navigator.share({ title: t.title || 'Bilješka', text: t.text });
  } catch (e) {
    if (e.name !== 'AbortError') toast('Dijeljenje nije uspjelo');
  }
  await closeSheet();
}

async function copyNote(n) {
  const t = await noteText(n, 'Otključaj za kopiranje');
  if (!t) return;
  try {
    await navigator.clipboard.writeText(t.text);
    toast('Tekst je kopiran');
  } catch {
    toast('Kopiranje nije uspjelo');
  }
  await closeSheet();
}

async function lockNote(n) {
  await closeSheet();
  const key = await getLockKey('Zaključaj bilješku', true);
  if (!key) return;
  const fresh = await getOne('notes', n.id);
  const enc = await encryptJSON(key, { html: noteHtml(fresh), body: fresh.body || '' });
  // plain text is replaced, only the encrypted copy stays in the database
  await put('notes', { ...fresh, html: '', body: '', images: 0, locked: true, enc });
  toast('Bilješka je zaključana');
  render();
}

async function unlockNote(n) {
  await closeSheet();
  const key = await getLockKey('Otključaj bilješku', false);
  if (!key) return;
  const fresh = await getOne('notes', n.id);
  const data = await decryptJSON(key, fresh.enc);
  await updateNote(n.id, { html: data.html, body: data.body, images: countImages(data.html), locked: undefined, enc: undefined, lockedByFolder: undefined });
  toast('Bilješka je otključana');
  render();
}

async function deleteNote(n) {
  const ok = await confirmSheet({
    title: 'Obrisati bilješku?',
    text: `„${n.title || 'Bez naslova'}” će biti trajno obrisana.`,
    confirmLabel: 'Obriši',
    danger: true,
  });
  if (!ok) return;
  await del('notes', n.id);
  const card = $('list').querySelector(`[data-id="${CSS.escape(n.id)}"]`);
  if (card) {                      // let the card fade out first
    card.classList.add('leaving');
    await new Promise(r => setTimeout(r, 200));
  }
  toast('Bilješka je obrisana');
  render();
}

/* ---------------- Backup (export / import) ----------------
   One JSON file with all notes, folders and the PIN check.
   Without encryption: locked notes stay encrypted, other notes are readable.
   With encryption (format 2): the whole file is encrypted with the PIN. */

function toB64(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
}
function fromB64(str) {
  const bin = atob(str);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
// binary data (salt, IV, encrypted content) is written as { $b64: "..." }
const backupReplacer = (k, v) =>
  v instanceof ArrayBuffer ? { $b64: toB64(new Uint8Array(v)) }
  : ArrayBuffer.isView(v) ? { $b64: toB64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) }
  : v;
const backupReviver = (k, v) =>
  v && typeof v === 'object' && typeof v.$b64 === 'string' ? fromB64(v.$b64) : v;

const today = () => new Date().toISOString().slice(0, 10);

// scope: nothing = everything, { folder } = one folder, { ids } = selected notes
function openExportSheet(scope = {}) {
  let encrypt = loadPref('encryptBackup', '1') === '1';
  const { folder, ids } = scope;
  showSheet(sh => {
    const box = el('div', 'pw-form');
    box.append(el('h3', null, folder ? `Izvezi mapu „${folder.name}”` : ids ? `Izvezi ${notesCount(ids.size)}` : 'Izvezi kopiju'),
      el('p', null, folder
        ? 'Datoteka sadrži sve bilješke iz ove mape. Uvoz (☰ → Uvezi) ih vraća u istu mapu.'
        : ids ? 'Datoteka sadrži odabrane bilješke. Uvoz (☰ → Uvezi) ih vraća u iste mape.'
        : 'Kopija sadrži sve bilješke i mape. Spremi je na Google Drive pa je imaš i ako izgubiš ili promijeniš mobitel.'));
    const tr = el('div', 'toggle-row');
    const txt = el('div', 'txt', 'Šifriraj PIN-om');
    txt.append(el('small', null, 'Bez PIN-a nitko ne može pročitati kopiju. Bez šifriranja su otvorene bilješke čitljive.'));
    const sw = el('button', 'switch' + (encrypt ? ' on' : ''));
    sw.type = 'button';
    sw.setAttribute('role', 'switch');
    sw.setAttribute('aria-label', 'Šifriraj PIN-om');
    sw.setAttribute('aria-checked', String(encrypt));
    sw.onclick = () => {
      encrypt = !encrypt;
      sw.classList.toggle('on', encrypt);
      sw.setAttribute('aria-checked', String(encrypt));
    };
    tr.append(txt, sw);
    box.append(tr);
    sh.append(box);
    const items = [];
    if (navigator.canShare)
      items.push({ icon: 'cloud', label: 'Spremi u Google Drive…', sub: 'ili drugdje', onClick: () => exportBackup('share', encrypt, scope) });
    items.push({ icon: 'phone', label: 'Spremi na uređaj', sub: 'Preuzimanja', onClick: () => exportBackup('download', encrypt, scope) });
    sh.append(menuList(items));
  });
}

async function buildBackup(encrypt, scope = {}) {
  const data = {
    app: 'biljeske', format: 1, version: APP_VERSION, exported: Date.now(),
    notes: await getAll('notes'), folders: await getAll('folders'), meta: await getAll('meta'),
  };
  // only part of the notes: keep their folders, and the PIN check (meta) that locked notes need
  if (scope.folder) data.notes = data.notes.filter(n => n.folderId === scope.folder.id);
  if (scope.ids) data.notes = data.notes.filter(n => scope.ids.has(n.id));
  if (scope.folder || scope.ids) {
    const used = new Set(data.notes.map(n => n.folderId));
    data.folders = data.folders.filter(f => used.has(f.id) || f.id === scope.folder?.id);
  }
  let json = JSON.stringify(data, backupReplacer);
  if (encrypt) {
    const key = await getLockKey('Šifriraj kopiju', true);    // sets up a PIN if there is none yet
    if (!key) return null;
    const lock = await getOne('meta', 'lock');
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const enc = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(json));
    json = JSON.stringify({
      app: 'biljeske', format: 2, encrypted: true, version: APP_VERSION, exported: data.exported,
      lock: { salt: lock.salt, iterations: lock.iterations, check: lock.check },
      payload: { iv, data: enc },
    }, backupReplacer);
  }
  return json;
}

function downloadFile(file) {
  const a = el('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}

async function exportBackup(how, encrypt, scope = {}) {
  savePref('encryptBackup', encrypt ? '1' : '0');
  await closeSheet();
  const json = await buildBackup(encrypt, scope);
  scope.done?.();                 // e.g. leave the selection mode
  if (!json) return;
  const full = !scope.folder && !scope.ids;
  // file name: biljeske-kopija-…, biljeske-mapa-posao-…, biljeske-odabrano-…
  const slug = scope.folder ? 'mapa-' + (norm(scope.folder.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'mapa')
    : scope.ids ? 'odabrano' : 'kopija';
  const what = scope.folder ? 'Mapa je' : scope.ids ? 'Bilješke su' : 'Kopija je';
  const base = `biljeske-${slug}-${today()}${encrypt ? '-sifrirano' : ''}`;
  const file = new File([json], base + '.json', { type: 'application/json' });
  if (how === 'share') {
    // Android does not share .json files, so a .txt with the same content is used there (import accepts both)
    const shareFile = navigator.canShare({ files: [file] }) ? file : new File([json], base + '.txt', { type: 'text/plain' });
    try {
      if (!navigator.canShare({ files: [shareFile] })) throw new Error('files');
      await navigator.share({ files: [shareFile], title: shareFile.name });
      if (full) savePref('lastBackup', String(Date.now()));
      toast(what + ' poslan' + (scope.folder ? 'a' : scope.ids ? 'e' : 'a'));
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
      toast('Dijeljenje ne radi ovdje, datoteka ide u Preuzimanja');
    }
  }
  downloadFile(file);
  if (full) savePref('lastBackup', String(Date.now()));
  if (how !== 'share') toast(what + (scope.ids ? ' spremljene' : ' spremljena') + ' u Preuzimanja');
}

/* ---- Import: own backups, Google Keep (Takeout .zip / .json), text files ---- */

function openImportSheet() {
  showSheet(sh => {
    sh.append(sheetTitle('Uvezi'));
    sh.append(el('p', null, 'Odaberi jednu ili više datoteka. Vrsta se prepozna sama.'));
    const pick = () => { $('importInput').click(); back(); };
    sh.append(menuList([
      { icon: 'upload', label: 'Sigurnosna kopija', sub: '.json / .txt', onClick: pick },
      { icon: 'apps', label: 'Google Keep', sub: 'Takeout .zip', onClick: pick },
      { icon: 'notes', label: 'Tekstualne datoteke', sub: '.txt, .md', onClick: pick },
    ]));
    sh.append(el('p', 'hint',
      'Google Keep: takeout.google.com → odaberi samo Keep → preuzmi .zip. ' +
      'Iz Samsung Notesa ili Keepa možeš i otvoriti bilješku → Dijeli → Bilješke, i ona se odmah doda ovdje.'));
  });
}

// minimal ZIP reader (stored or deflate entries), enough for Google Takeout
async function openZip(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  const dv = new DataView(buf.buffer);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--)
    if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) throw new Error('not a zip');
  let count = dv.getUint16(eocd + 10, true);
  let off = dv.getUint32(eocd + 16, true);
  const dec = new TextDecoder();
  const entries = new Map();
  for (let i = 0; i < count && dv.getUint32(off, true) === 0x02014b50; i++) {
    const method = dv.getUint16(off + 10, true);
    let csize = dv.getUint32(off + 20, true);
    const nameLen = dv.getUint16(off + 28, true), extraLen = dv.getUint16(off + 30, true), commentLen = dv.getUint16(off + 32, true);
    let local = dv.getUint32(off + 42, true);
    const name = dec.decode(buf.subarray(off + 46, off + 46 + nameLen));
    // ZIP64: sizes that do not fit 32 bits are in an extra field
    if (csize === 0xffffffff || local === 0xffffffff) {
      let p = off + 46 + nameLen;
      const end = p + extraLen;
      while (p + 4 <= end) {
        const id = dv.getUint16(p, true), size = dv.getUint16(p + 2, true);
        if (id === 1) {
          let q = p + 4;
          if (dv.getUint32(off + 24, true) === 0xffffffff) q += 8;          // uncompressed size
          if (csize === 0xffffffff) { csize = Number(dv.getBigUint64(q, true)); q += 8; }
          if (local === 0xffffffff) local = Number(dv.getBigUint64(q, true));
        }
        p += 4 + size;
      }
    }
    entries.set(name, { method, csize, local });
    off += 46 + nameLen + extraLen + commentLen;
  }
  const read = async name => {
    const e = entries.get(name);
    const start = e.local + 30 + dv.getUint16(e.local + 26, true) + dv.getUint16(e.local + 28, true);
    const data = buf.subarray(start, start + e.csize);
    if (e.method === 0) return data;
    if (e.method !== 8) throw new Error('compression');
    const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  };
  return { names: [...entries.keys()].filter(n => !n.endsWith('/')), read };
}

// short stable id, so importing the same file twice does not duplicate notes
function hashId(prefix, str) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619);
    h2 = Math.imul(h2 + c, 2246822519) ^ (h2 >>> 13);
  }
  return prefix + '-' + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
}

const escapeHtml = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function htmlToText(html) {
  const d = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html').body;
  for (const b of d.querySelectorAll('br')) b.replaceWith('\n');
  for (const b of d.querySelectorAll('div,p,li,h1,h2,h3')) b.append('\n');
  return d.textContent.replace(/​/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

const isKeepNote = o => o && typeof o === 'object' && !Array.isArray(o) &&
  ('textContent' in o || 'listContent' in o || 'textContentHtml' in o) && ('userEditedTimestampUsec' in o || 'createdTimestampUsec' in o);

// Google Keep note (from Takeout) -> our note; readFile(path) gives attachment bytes when importing a zip
async function fromKeep(k, readFile) {
  if (k.isTrashed) return null;
  let html = k.textContentHtml ? sanitize(k.textContentHtml) : textToHtml(k.textContent || '');
  if (Array.isArray(k.listContent) && k.listContent.length) {
    html += '<ul class="todo">' + k.listContent.map(i =>
      `<li${i.isChecked ? ' data-checked="true"' : ''}>${escapeHtml(String(i.text || '')) || '<br>'}</li>`).join('') + '</ul>';
  }
  for (const a of k.attachments || []) {
    if (!readFile || !/^image\//.test(a.mimetype || '') || !a.filePath) continue;
    try {
      const bytes = await readFile(a.filePath);
      if (bytes) html += `<img src="${await fileToDataUrl(new Blob([bytes], { type: a.mimetype }))}" alt="">`;
    } catch { /* attachment missing: skip it */ }
  }
  const created = Math.round(Number(k.createdTimestampUsec) / 1000) || Date.now();
  const updated = Math.round(Number(k.userEditedTimestampUsec) / 1000) || created;
  return {
    id: hashId('keep', String(k.createdTimestampUsec) + '|' + (k.title || '')),
    title: String(k.title || '').slice(0, 200), html, created, updated,
    folderName: k.labels?.[0]?.name || 'Google Keep',
  };
}

function fromText(fileName, text, modified) {
  const title = fileName.replace(/^.*\//, '').replace(/\.(txt|md|markdown)$/i, '');
  return {
    id: hashId('txt', fileName + '|' + text.length + '|' + text.slice(0, 200)),
    title: title.slice(0, 200), html: textToHtml(text.replace(/\r\n?/g, '\n')),
    created: modified || Date.now(), updated: modified || Date.now(),
    folderName: 'Uvezeno',
  };
}

async function importFiles(files) {
  const found = [];          // notes from other apps
  const backups = [];
  let failed = 0;
  const handleText = async (name, text, modified, readFile) => {
    const trimmed = text.trim();
    if (trimmed.startsWith('{')) {
      let o = null;
      try { o = JSON.parse(trimmed, backupReviver); } catch { /* not JSON, treat as text */ }
      if (o?.app === 'biljeske') { backups.push(o); return; }
      if (isKeepNote(o)) { const n = await fromKeep(o, readFile); if (n) found.push(n); return; }
      if (o && /\.json$/i.test(name)) return;           // some other JSON file: skip
    }
    if (/\.json$/i.test(name) || /(^|\/)Labels\.txt$/i.test(name) || !trimmed) return;
    found.push(fromText(name, text, modified));
  };

  toast('Čitam datoteke…');
  for (const file of files) {
    try {
      if (/\.zip$/i.test(file.name) || /zip/.test(file.type)) {
        const zip = await openZip(file);
        const td8 = new TextDecoder();
        for (const name of zip.names) {
          if (!/\.(json|txt|md)$/i.test(name)) continue;
          const dir = name.slice(0, name.lastIndexOf('/') + 1);
          const readFile = async p => {
            const match = zip.names.find(x => x === dir + p) || zip.names.find(x => x.endsWith('/' + p));
            return match ? zip.read(match) : null;
          };
          await handleText(name, td8.decode(await zip.read(name)), null, readFile);
        }
      } else {
        await handleText(file.name, await file.text(), file.lastModified, null);
      }
    } catch {
      failed++;
    }
  }

  for (const b of backups) await importBackupData(b);
  if (found.length) await importForeign(found);
  else if (!backups.length) toast(failed ? 'Datoteka se ne može pročitati' : 'U datotekama nema bilješki za uvoz');
}

async function importForeign(found) {
  const byFolder = new Map();
  for (const n of found) byFolder.set(n.folderName, (byFolder.get(n.folderName) || 0) + 1);
  const ok = await confirmSheet({
    title: `Uvesti ${notesCount(found.length)}?`,
    text: 'Bilješke idu u mape: ' + [...byFolder].map(([f, c]) => `„${f}” (${c})`).join(', ') +
          '. Kasnije ih možeš premjestiti kamo želiš.',
    confirmLabel: 'Uvezi',
  });
  if (!ok) return;
  const existing = new Map((await getAll('notes')).map(n => [n.id, n]));
  const folderList = await getAll('folders');
  const newFolders = [];
  const folderFor = name => {
    let f = [...folderList, ...newFolders].find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!f) {
      f = { id: crypto.randomUUID(), name: name.slice(0, 40), color: COLORS[(folderList.length + newFolders.length + 2) % COLORS.length], created: Date.now() };
      newFolders.push(f);
    }
    return f.id;
  };
  let added = 0;
  const records = [];
  for (const n of found) {
    const cur = existing.get(n.id);
    if (cur && cur.updated >= n.updated) continue;
    const html = sanitize(n.html);
    records.push({
      id: n.id, title: n.title, html, body: htmlToText(html), images: countImages(html),
      created: n.created, updated: n.updated, folderId: cur ? cur.folderId : folderFor(n.folderName),
    });
    added++;
  }
  await runTransaction(['notes', 'folders'], t => {
    for (const f of newFolders) t.objectStore('folders').put(f);
    for (const r of records) t.objectStore('notes').put(r);
  });
  setFilter('all');
  await render();
  toast(added ? `Uvezeno: ${notesCount(added)}` : 'Sve te bilješke već postoje');
}

// own backup file (already parsed)
// A folder / note from outside (a backup or Google Drive) with only the fields the app knows, checked and cleaned
function cleanFolder(f) {
  if (!f || typeof f.id !== 'string' || typeof f.name !== 'string') return null;
  const color = OLD_COLORS.includes(f.color) ? COLORS[OLD_COLORS.indexOf(f.color)]
    : /^#[0-9a-f]{6}$/i.test(f.color) ? f.color : COLORS[5];
  const folder = { id: f.id, name: f.name.slice(0, 40), color, created: Number(f.created) || 0 };
  if (f.locked) folder.locked = true;
  return folder;
}

function cleanNote(n) {
  if (!n || typeof n.id !== 'string' || typeof n.updated !== 'number') return null;
  const enc = n.enc;
  const bin = v => v instanceof Uint8Array || v instanceof ArrayBuffer;
  if (n.locked && !(bin(enc?.iv) && bin(enc.data))) return null;
  const note = {
    id: n.id, title: String(n.title || ''), folderId: typeof n.folderId === 'string' ? n.folderId : null,
    updated: n.updated, created: Number(n.created) || n.updated, images: Number(n.images) || 0,
    body: n.locked ? '' : String(n.body || ''),
    html: n.locked ? '' : sanitize(String(n.html ?? textToHtml(n.body || ''))),
  };
  if (n.locked) { note.locked = true; note.enc = { iv: enc.iv, data: enc.data }; note.images = 0; if (n.lockedByFolder) note.lockedByFolder = true; }
  if (n.pinned === true) note.pinned = true;
  return note;
}

async function importBackupData(data) {
  if (data.encrypted) {
    const lock = data.lock;
    if (!lock?.salt || !lock.check || !data.payload) { toast('Ova kopija je oštećena'); return; }
    const key = await openPin({
      title: 'Šifrirana kopija',
      text: 'Upiši PIN koji je vrijedio kad je kopija napravljena.',
      onPin: async pin => {
        const k = await deriveKey(pin, lock.salt, lock.iterations || KDF_ITERATIONS);
        try { await decryptJSON(k, lock.check); return { done: k }; } catch { return { error: 'Pogrešan PIN' }; }
      },
    });
    if (!key) return;
    try {
      const buf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.payload.iv }, key, data.payload.data);
      data = JSON.parse(td.decode(buf), backupReviver);
    } catch {
      toast('Kopija se ne može dešifrirati');
      return;
    }
  }
  if (data?.app !== 'biljeske' || !Array.isArray(data.notes) || !Array.isArray(data.folders)) {
    toast('Ovo nije ispravna kopija bilješki');
    return;
  }
  const ok = await confirmSheet({
    title: 'Uvesti kopiju?',
    text: `Kopija sadrži ${notesCount(data.notes.length)} i ${plural(data.folders.length, 'mapu', 'mape', 'mapa')}. Postojeće bilješke ostaju. ` +
          'Ako ista bilješka postoji na oba mjesta, zadržava se novija verzija.',
    confirmLabel: 'Uvezi',
  });
  if (!ok) return;

  const localNotes = new Map((await getAll('notes')).map(n => [n.id, n]));
  const localFolders = new Set((await getAll('folders')).map(f => f.id));
  const localLock = await getOne('meta', 'lock');
  const backupLock = (data.meta || []).find(m => m && m.id === 'lock' && m.salt && m.check);
  const sameLock = !!(localLock && backupLock && toB64(localLock.salt) === toB64(backupLock.salt));
  const localHasLocked = [...localNotes.values()].some(n => n.locked);
  // take over the PIN from the backup only if no local note depends on the current one
  const adoptLock = !!backupLock && !sameLock && !localHasLocked;
  const lockedUsable = !backupLock || sameLock || adoptLock;

  let added = 0, skipped = 0;
  await runTransaction(['notes', 'folders', 'meta'], t => {
    for (const f of data.folders) {
      const folder = cleanFolder(f);
      if (!folder || localFolders.has(folder.id)) continue;
      if (!lockedUsable) delete folder.locked;
      t.objectStore('folders').put(folder);
    }
    for (const n of data.notes) {
      const note = cleanNote(n);
      if (!note) continue;
      if (note.locked && !lockedUsable) { skipped++; continue; }
      const cur = localNotes.get(note.id);
      if (cur && cur.updated >= note.updated) continue;
      t.objectStore('notes').put(note);
      added++;
    }
    if (adoptLock) t.objectStore('meta').put(backupLock);
  });
  await render();
  toast(`Uvezeno: ${notesCount(added)}` + (skipped ? ` · preskočeno zaključanih: ${skipped} (drugi PIN)` : ''));
}

/* ---- Share target: "Dijeli → Bilješke" from another app creates a new note ---- */

async function receiveShared() {
  const p = new URLSearchParams(location.search);
  if (!p.has('title') && !p.has('text') && !p.has('url')) return false;
  history.replaceState({ depth: 0 }, '', location.pathname);     // clean address, a reload does not add it twice
  let title = (p.get('title') || '').trim();
  let text = (p.get('text') || '').replace(/\r\n?/g, '\n');
  const url = p.get('url');
  if (url && !text.includes(url)) text += (text ? '\n' : '') + url;
  if (!title) {
    // first short line becomes the title (Samsung Notes and Keep send title and text together)
    const lines = text.split('\n');
    if (lines.length > 1 && lines[0].trim().length <= 80) {
      title = lines.shift().trim();
      while (lines.length && !lines[0].trim()) lines.shift();
      text = lines.join('\n');
    }
  }
  if (!title && !text.trim()) return false;
  const now = Date.now();
  const note = { id: crypto.randomUUID(), title, html: textToHtml(text), body: text.trim(), images: 0, folderId: null, created: now, updated: now };
  await put('notes', note);
  await render();
  openEditor(note, null);
  toast('Bilješka je dodana');
  return true;
}

/* ---------------- Editor ---------------- */

async function openNote(n) {
  const fresh = await getOne('notes', n.id);
  if (!fresh) return render();
  if (!fresh.locked) return openEditor(fresh, null);
  const key = await keyFor(fresh, fresh.title || 'Zaključana bilješka');
  if (!key) return;
  const latest = await getOne('notes', n.id);     // re-read: a PIN migration may have re-encrypted it
  const data = await decryptJSON(key, latest.enc);
  openEditor({ ...latest, html: data.html, body: data.body }, key);
}

// remember which card was at the top of the screen, to come back to the same place
// (cards far off the screen have estimated heights, so a plain scroll position is not exact)
let homeAnchor = null;
function openEditor(n, key) {
  homeScroll = window.scrollY;
  const top = $('appbarMain').closest('.appbar').getBoundingClientRect().bottom;
  // not the opened note itself: if it is edited, it moves to the top of the list
  const card = [...$('list').querySelectorAll('.note')].find(c => c.getBoundingClientRect().bottom > top && c.dataset.id !== n?.id);
  homeAnchor = card ? { id: card.dataset.id, y: card.getBoundingClientRect().top } : null;
  const now = Date.now();
  current = n
    ? { ...n }
    : { id: crypto.randomUUID(), title: '', body: '', html: '', images: 0,
        folderId: folderById(filter) ? filter : null, created: now, updated: now };
  // a new note inside an opened locked folder is encrypted like the others there
  if (!n && current.folderId && current.folderId === openFolderId && folderKey) {
    key = folderKey;
    current.lockedByFolder = true;
  }
  currentKey = key || null;
  dirty = false;
  lastRange = null;

  $('title').value = current.title || '';
  $('body').innerHTML = sanitize(noteHtml(current));
  $('saveState').textContent = '';
  $('lockBadge').hidden = !currentKey;
  showTools(false);

  pushLayer(closeEditor);
  show('editor');
  window.scrollTo(0, 0);
  if (!n) $('title').focus();
}

async function closeEditor() {
  await flushSave();
  current = null;
  currentKey = null;
  $('body').innerHTML = '';            // do not keep decrypted text in the page
  await render();                      // build the list while it is still hidden, then slide it in
  show('home');
  const card = homeAnchor && $('list').querySelector(`.note[data-id="${CSS.escape(homeAnchor.id)}"]`);
  if (card) window.scrollTo(0, window.scrollY + card.getBoundingClientRect().top - homeAnchor.y);
  else window.scrollTo(0, homeScroll);
}

function markDirty() {
  dirty = true;
  $('saveState').textContent = '…';
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveCurrent, SAVE_DELAY);
}

async function saveCurrent() {
  clearTimeout(saveTimer);
  saveTimer = null;
  if (!current) return;
  const bodyEl = $('body');
  const html = sanitize(bodyEl.innerHTML);
  const text = bodyEl.innerText.replace(/\u200B/g, '').trim();
  const images = bodyEl.querySelectorAll('img').length;
  const title = $('title').value.trim();
  // notes from v1.0 have no creation time: the last edit before this one is the best guess
  current = { ...current, created: createdOf(current), title, html, body: text, images, updated: Date.now() };
  dirty = false;
  if (!title && !text && !images) {        // empty note is not kept
    await del('notes', current.id);
    $('saveState').textContent = '';
    return;
  }
  let record = current;
  if (currentKey) {
    const enc = await encryptJSON(currentKey, { html, body: text });
    record = { ...current, html: '', body: '', images: 0, locked: true, enc };
  }
  await put('notes', record);
  $('saveState').textContent = 'Spremljeno';
}

// "Spremi": save everything now and go back to the list
async function saveAndClose() {
  clearTimeout(saveTimer);
  const empty = !$('title').value.trim() && !$('body').innerText.replace(/\u200B/g, '').trim() && !$('body').querySelector('img');
  if (current) await saveCurrent();
  await back();
  if (!empty) toast('Spremljeno');
}

async function flushSave() {
  if (current && dirty) await saveCurrent();
}

/* Selection helpers */
function selectionElement() {
  const sel = getSelection();
  if (!sel.rangeCount) return null;
  const n = sel.anchorNode;
  const e = n && (n.nodeType === Node.ELEMENT_NODE ? n : n.parentElement);
  return e && $('body').contains(e) ? e : null;
}

// Make sure the caret is inside the editor before running a command
function ensureCaret() {
  const body = $('body');
  if (selectionElement()) return;
  body.focus();
  const sel = getSelection();
  sel.removeAllRanges();
  if (lastRange && body.contains(lastRange.startContainer)) {
    sel.addRange(lastRange);
  } else {
    const r = document.createRange();
    r.selectNodeContents(body);
    r.collapse(false);
    sel.addRange(r);
  }
}

const MARK = 'x-mark-font';      // temporary font name used to find the selected text

const elementOf = n => (n && (n.nodeType === Node.ELEMENT_NODE ? n : n.parentElement));
// element at the caret, also when the editor lost focus (e.g. a toolbar tap)
function caretElement() {
  const e = selectionElement() || (lastRange && elementOf(lastRange.startContainer));
  return e && $('body').contains(e) ? e : null;
}

/* Wraps the selected text in plain <span>s and returns them.
   With nothing selected, an empty span is placed at the caret so new typing goes into it. */
function markSelection() {
  ensureCaret();
  const sel = getSelection();
  const r = sel.getRangeAt(0);
  if (r.collapsed) {
    const s = document.createElement('span');
    s.textContent = '​';           // zero-width space keeps the caret inside the span
    r.insertNode(s);
    const nr = document.createRange();
    nr.setStart(s.firstChild, 1);
    nr.collapse(true);
    sel.removeAllRanges();
    sel.addRange(nr);
    return [s];
  }
  // the browser splits the selection across paragraphs and list items for us
  document.execCommand('styleWithCSS', false, false);
  document.execCommand('fontName', false, MARK);
  const spans = [];
  for (const f of $('body').querySelectorAll('font')) {
    if (f.getAttribute('face') !== MARK) continue;
    const s = document.createElement('span');
    s.append(...f.childNodes);
    f.replaceWith(s);
    spans.push(s);
  }
  if (spans.length) {
    const nr = document.createRange();
    nr.setStartBefore(spans[0]);
    nr.setEndAfter(spans[spans.length - 1]);
    sel.removeAllRanges();
    sel.addRange(nr);
  }
  return spans;
}

function unwrap(e) { e.replaceWith(...e.childNodes); }

// Moves `node` out of its ancestor `anc`, splitting anc into a part before and a part after
function splitOut(node, anc) {
  const r = document.createRange();
  r.setStartAfter(node);
  r.setEnd(anc, anc.childNodes.length);
  const tail = r.extractContents();
  r.setStartBefore(node);
  r.setEnd(anc, anc.childNodes.length);
  const mid = r.extractContents();       // node itself is moved, wrappers between are copied
  const after = anc.cloneNode(false);
  after.append(tail);
  anc.after(mid, after);
  const isEmpty = e => !e.textContent.replace(/​/g, '') && !e.querySelector('img');
  if (isEmpty(after)) after.remove();
  if (isEmpty(anc)) anc.remove();
}

/* Sets one text style (data-c, data-h, data-u, data-fs) on the selection.
   value null removes it. Each span carries only one style, so styles never stack up. */
function applyStyle(attr, value) {
  const spans = markSelection();
  for (const m of spans) {
    for (const d of [...m.querySelectorAll(`span[${attr}]`)]) unwrap(d);
    let a;
    while ((a = m.parentElement.closest(`span[${attr}]`)) && $('body').contains(a)) splitOut(m, a);
    if (value) m.setAttribute(attr, value);
  }
  markDirty();
  updateToolbar();
}

function listKind(list) {
  if (!list) return null;
  if (list.tagName === 'OL') return 'number';
  for (const k of ['todo', 'dash', 'arrow']) if (list.classList.contains(k)) return k;
  return 'bullet';
}

/* ---- Lists (v1.6.0) ----
   Lists are built here instead of with the browser's insertOrderedList/insertUnorderedList:
   those move the caret to the start of the line and give different HTML in every browser.
   A sub-list sits right after its parent item, inside the same list (<ol><li>a</li><ol><li>b</li></ol></ol>),
   which is also what Chrome itself produces when Enter is pressed in a sub-list. */

const isList = e => !!e && e.nodeType === Node.ELEMENT_NODE && (e.tagName === 'UL' || e.tagName === 'OL');
const BLOCKS = new Set(['DIV', 'P', 'H1', 'H2', 'H3', 'UL', 'OL', 'LI']);
let movedTo = new Map();        // element replaced during a list change -> its replacement (to put the caret back)

// caret/selection as points that survive moving nodes around
function saveCaret() {
  const sel = getSelection();
  if (!sel.rangeCount) return null;
  const r = sel.getRangeAt(0);
  const pt = (c, o) => ({ c, o, before: c.nodeType === Node.TEXT_NODE ? null : c.childNodes[o] || null });
  return [pt(r.startContainer, r.startOffset), pt(r.endContainer, r.endOffset)];
}

function restoreCaret(saved, fallback) {
  const body = $('body');
  const where = p => {
    if (!p) return null;
    if (p.c.nodeType === Node.TEXT_NODE && body.contains(p.c)) return [p.c, Math.min(p.o, p.c.length)];
    if (p.before && body.contains(p.before)) return [p.before.parentNode, [...p.before.parentNode.childNodes].indexOf(p.before)];
    let c = p.c;
    while (movedTo.has(c)) c = movedTo.get(c);
    if (c.nodeType === Node.ELEMENT_NODE && body.contains(c)) return [c, Math.min(p.o, c.childNodes.length)];
    return null;
  };
  let a = saved && where(saved[0]);
  let b = saved && where(saved[1]);
  if (!a && fallback && body.contains(fallback)) a = [fallback, fallback.childNodes.length];
  if (!a) return;
  if (!b) b = a;
  const r = document.createRange();
  r.setStart(...a);
  try { r.setEnd(...b); } catch { r.collapse(true); }
  if (r.collapsed && (r.startContainer !== a[0] || r.startOffset !== a[1])) r.setStart(...a);
  const sel = getSelection();
  sel.removeAllRanges();
  sel.addRange(r);
}

// Every line directly in the editor gets its own <div>. Chrome leaves the first line
// as bare text, and lines separated by <br> (pasted text, photos) have no block of their own.
function wrapLooseLines() {
  const body = $('body');
  let run = [];
  const caret = getSelection().anchorNode;
  const flush = () => {
    const keep = run.some(n => n.nodeType !== Node.TEXT_NODE || n.data.trim() || n === caret);
    if (run.length && keep) {
      const d = document.createElement('div');
      run[0].before(d);
      d.append(...run);
    }
    run = [];
  };
  for (const n of [...body.childNodes]) {
    if (n.nodeType === Node.ELEMENT_NODE && BLOCKS.has(n.tagName)) { flush(); continue; }
    run.push(n);
    if (n.nodeName === 'BR') flush();        // <br> ends the line and stays at the end of its <div>
  }
  flush();
}

// lines the user can turn into list items: plain blocks at the top and all list items
function lineElements() {
  const body = $('body');
  return [...body.querySelectorAll('li'), ...[...body.children].filter(e => !isList(e) && BLOCKS.has(e.tagName))]
    .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
}

function selectedLines() {
  const sel = getSelection();
  if (!sel.rangeCount) return [];
  const r = sel.getRangeAt(0);
  let lines = lineElements().filter(e => r.intersectsNode(e));
  // a selection that ends right at the start of the next line does not take that line too
  if (lines.length > 1 && !r.collapsed) {
    const last = lines[lines.length - 1];
    const head = document.createRange();
    head.setStart(last, 0);
    head.setEnd(r.endContainer, r.endOffset);
    if (!head.toString() && !head.cloneContents().querySelector?.('img')) lines.pop();
  }
  return lines;
}

function newList(kind) {
  const l = document.createElement(kind === 'number' ? 'ol' : 'ul');
  if (kind !== 'number' && kind !== 'bullet') l.className = kind;
  return l;
}

function setListKind(list, kind) {
  let l = list;
  const tag = kind === 'number' ? 'OL' : 'UL';
  if (list.tagName !== tag) {
    l = document.createElement(tag);
    l.append(...list.childNodes);
    list.replaceWith(l);
    movedTo.set(list, l);
  }
  l.removeAttribute('class');
  if (kind !== 'number' && kind !== 'bullet') l.className = kind;
  return l;
}

// a line (<div>) becomes one or more items; <br> inside it starts a new item
function blockToItems(b) {
  const parts = [[]];
  for (const n of [...b.childNodes]) {
    if (n.nodeName === 'BR') parts.push([]);
    else parts[parts.length - 1].push(n);
  }
  if (parts.length > 1 && !parts[parts.length - 1].length) parts.pop();
  return parts.map(p => {
    const li = document.createElement('li');
    li.append(...p);
    if (!li.textContent && !li.querySelector('img, br')) li.append(document.createElement('br'));   // keeps an empty item visible
    return li;
  });
}

// items after `li` go into a new list of the same kind right after li's list
function splitListAfter(li) {
  const list = li.parentElement;
  if (!li.nextSibling) return null;
  const tail = list.cloneNode(false);
  while (li.nextSibling) tail.append(li.nextSibling);
  list.after(tail);
  return tail;
}

// list items stay in the list that contains them; the list around a nested list is its parent level
function parentLevel(li) {
  const list = li.parentElement;
  const up = list?.parentElement;
  if (isList(up)) return { anchor: list, outer: up };
  if (up?.tagName === 'LI' && isList(up.parentElement)) return { anchor: up, outer: up.parentElement };
  return null;
}

// one level deeper: the item hangs under the item above it (its own sub-items move with it)
function indentItem(li) {
  const list = li.parentElement;
  const prev = li.previousElementSibling;
  if (!prev) return false;                       // the first item has nothing to hang under
  const kids = isList(li.nextElementSibling) ? li.nextElementSibling : null;
  let sub;
  if (isList(prev)) sub = prev;
  else if (prev.tagName === 'LI' && isList(prev.lastElementChild)) sub = prev.lastElementChild;
  else {
    sub = list.cloneNode(false);
    li.before(sub);
  }
  sub.append(li);
  if (kids) sub.append(kids);
  return true;
}

// one level up; the items below it in the same sub-list become its sub-items
function outdentItem(li) {
  const lvl = parentLevel(li);
  if (!lvl) return false;
  const list = li.parentElement;
  const tail = splitListAfter(li);
  lvl.anchor.after(li);
  if (tail) li.after(tail);
  if (!list.children.length) list.remove();
  return true;
}

// the item becomes a normal line again
function unlistItem(li) {
  while (parentLevel(li)) outdentItem(li);
  const list = li.parentElement;
  if (!isList(list)) return null;
  splitListAfter(li);
  const div = document.createElement('div');
  div.append(...li.childNodes);
  if (!div.firstChild) div.append(document.createElement('br'));
  list.after(div);
  li.remove();
  movedTo.set(li, div);
  if (!list.children.length) list.remove();
  return div;
}

// neighbouring lists of the same kind at the top are joined (numbering continues)
function joinLists() {
  for (const l of [...$('body').querySelectorAll('ul, ol')]) {
    const next = l.nextElementSibling;
    if (l.isConnected && isList(next) && next.tagName === l.tagName && next.className === l.className
        && next.firstElementChild?.tagName === 'LI') {
      l.append(...next.childNodes);
      next.remove();
    }
  }
}

function listChange(fn) {
  ensureCaret();
  const saved = saveCaret();
  movedTo = new Map();
  wrapLooseLines();
  restoreCaret(saved);
  const fallback = fn(selectedLines());
  restoreCaret(saved, fallback);
  movedTo = new Map();
  markDirty();
  updateToolbar();
}

// kind: bullet | number | dash | arrow | todo. Choosing the current kind removes the list.
function setList(kind) {
  listChange(lines => {
    if (!lines.length) return null;
    if (lines.every(e => e.tagName === 'LI' && listKind(e.parentElement) === kind)) {
      let first = null;
      for (const li of lines) first = first || unlistItem(li);
      return first;
    }
    // touched lists change kind as a whole, so a list never has mixed markers
    for (const l of new Set(lines.filter(e => e.tagName === 'LI').map(e => e.parentElement))) setListKind(l, kind);
    let first = null, list = null;
    for (const b of lines.filter(e => e.tagName !== 'LI')) {
      const items = blockToItems(b);
      // consecutive lines go into the same list
      if (!list || list.nextSibling !== b) {
        list = newList(kind);
        b.before(list);
      }
      list.append(...items);
      b.remove();
      movedTo.set(b, items[0]);
      first = first || items[0];
    }
    joinLists();
    return first;
  });
}

// deeper (Tab) or back out (Shift+Tab) for the selected items
function indentList(deeper) {
  const lis = selectedLines().filter(e => e.tagName === 'LI');
  if (!lis.length) return false;
  listChange(() => {
    for (const li of deeper ? lis : lis.reverse()) (deeper ? indentItem : outdentItem)(li);
    return null;
  });
  return true;
}

// typing "- ", "* ", "1. ", "-> " or "[] " at the start of a line starts a list
const LIST_SHORTCUTS = [[/^[-–—]$/, 'dash'], [/^[*•]$/, 'bullet'], [/^1[.)]$/, 'number'], [/^(->|→)$/, 'arrow'], [/^\[ ?\]$/, 'todo']];
function listShortcut() {
  const sel = getSelection();
  if (!sel.isCollapsed || sel.anchorNode?.nodeType !== Node.TEXT_NODE) return;
  const node = sel.anchorNode;
  const off = sel.anchorOffset;
  const typed = node.data.slice(0, off).replace(/ /g, ' ');
  if (!typed.endsWith(' ') || typed.length > 4) return;
  const kind = LIST_SHORTCUTS.find(([re]) => re.test(typed.slice(0, -1)))?.[1];
  if (!kind || node.parentElement.closest('li')) return;
  // the marker must be the very start of the line
  const body = $('body');
  let line = node;
  while (line.parentNode !== body) line = line.parentNode;
  if (line.nodeType === Node.TEXT_NODE || line.nodeName === 'BR') {
    let p = line.previousSibling;
    while (p && p.nodeName !== 'BR' && !BLOCKS.has(p.nodeName)) { if (p.textContent) return; p = p.previousSibling; }
  } else {
    const r = document.createRange();
    r.setStart(line, 0);
    r.setEnd(node, 0);
    if (r.toString() || r.cloneContents().querySelector('img')) return;
  }
  node.deleteData(0, off);
  const r = document.createRange();
  r.setStart(node, 0);
  sel.removeAllRanges();
  sel.addRange(r);
  setList(kind);
}

// Backspace at the start of an item removes the marker first (sub-item: one level up), like in Word
function backspaceInList(e) {
  const sel = getSelection();
  if (!sel.isCollapsed || !sel.rangeCount) return;
  const li = selectionElement()?.closest('li');
  if (!li) return;
  const r = document.createRange();
  r.setStart(li, 0);
  r.setEnd(sel.anchorNode, sel.anchorOffset);
  if (r.toString().replace(/​/g, '') || r.cloneContents().querySelector('img')) return;
  e.preventDefault();
  listChange(() => {
    if (parentLevel(li)) outdentItem(li);
    else return unlistItem(li);
    return null;
  });
}

/* Toolbar (hidden behind the pencil) and its option panels */
let panelCmd = null;

function showTools(open) {
  closePanel();
  $('tools').hidden = !open;
  $('penBtn').hidden = open;
  if (open) updateToolbar();
}

function closePanel() {
  panelCmd = null;
  $('toolPanel').hidden = true;
  for (const b of $('toolbar').querySelectorAll('.open')) b.classList.remove('open');
}

const PANEL_ATTR = { underline: 'data-u', color: 'data-c', highlight: 'data-h', size: 'data-fs' };

function currentValue(cmd) {
  const e = caretElement();
  if (cmd === 'list') {
    const k = listKind(e?.closest('li')?.parentElement);
    return k === 'todo' ? null : k;
  }
  const attr = PANEL_ATTR[cmd];
  return e?.closest(`span[${attr}]`)?.getAttribute(attr) || '';
}

function openPanel(cmd) {
  if (panelCmd === cmd) return closePanel();
  closePanel();
  panelCmd = cmd;
  $('toolbar').querySelector(`[data-cmd="${cmd}"]`).classList.add('open');
  const p = $('toolPanel');
  p.replaceChildren();
  p.hidden = false;
  p.append(el('div', 'panel-title',
    { underline: 'Podcrtavanje', color: 'Boja slova', highlight: 'Isticanje', size: 'Veličina slova', list: 'Popis' }[cmd]));
  const row = el('div', 'panel-row');
  p.append(row);
  const cur = currentValue(cmd);
  const opt = (cls, label, active, onClick) => {
    const b = el('button', 'opt ' + cls + (active ? ' active' : ''));
    b.type = 'button';
    b.title = label;
    b.setAttribute('aria-label', label);
    b.onclick = () => { onClick(); closePanel(); };
    row.append(b);
    return b;
  };
  const attr = PANEL_ATTR[cmd];

  if (cmd === 'size') {
    for (const [v, label, size] of SIZES) {
      const b = opt('text-opt', label, cur === v, () => applyStyle(attr, v || null));
      b.textContent = label;
      b.style.fontSize = size;
    }
  } else if (cmd === 'list') {
    for (const [v, glyph, label] of LISTS) {
      const b = opt('glyph-opt', label, cur === v, () => setList(v));
      b.textContent = glyph;
    }
    // deeper / back out: the panel stays open, so the button can be tapped again
    const inList = !!caretElement()?.closest('li');
    for (const [deeper, label, ic] of [[false, 'Izvuci', 'outdent'], [true, 'Uvuci', 'indent']]) {
      const b = el('button', 'opt glyph-opt indent-opt');
      b.type = 'button';
      b.title = label;
      b.setAttribute('aria-label', label);
      b.innerHTML = icon(ic);
      b.disabled = !inList;
      b.onclick = () => { indentList(deeper); updateToolbar(); };
      row.append(b);
    }
    row.lastElementChild.previousElementSibling.before(el('span', 'opt-sep'));
  } else {
    row.classList.add('colors');
    opt('swatch none', cmd === 'color' ? 'Zadana boja' : 'Bez', !cur, () => applyStyle(attr, null)).innerHTML = icon('close');
    const colors = cmd === 'highlight' ? HL_COLORS : cmd === 'underline' ? UL_COLORS : TEXT_COLORS;
    for (const [v, label] of colors) {
      const b = opt('swatch', label, cur === v, () => applyStyle(attr, v));
      if (cmd === 'underline') {      // underline: show a "U" underlined in that color
        b.classList.add('u-swatch');
        b.textContent = 'U';
        b.style.textDecoration = `underline 3px var(--${v === 'white' ? 'u' : 't'}-${v})`;
        b.style.textUnderlineOffset = '4px';
      } else {
        b.style.background = `var(--${cmd === 'highlight' ? 'h' : 't'}-${v})`;
        if (v === 'white') b.classList.add('white');
      }
    }
  }
}

function runCmd(cmd) {
  if (cmd === 'close') { showTools(false); return; }
  if (cmd === 'image') { closePanel(); $('imgInput').click(); return; }
  if (PANEL_ATTR[cmd] || cmd === 'list') { openPanel(cmd); return; }
  closePanel();
  ensureCaret();
  switch (cmd) {
    case 'bold':
    case 'italic':
      document.execCommand('styleWithCSS', false, false);
      document.execCommand(cmd);
      break;
    case 'todo': setList('todo'); return;
  }
  markDirty();
  updateToolbar();
}

function updateToolbar() {
  if ($('tools').hidden) return;
  const e = selectionElement();
  const kind = listKind(e?.closest('li')?.parentElement);
  const on = {
    bold: !!e && document.queryCommandState('bold'),
    italic: !!e && document.queryCommandState('italic'),
    list: !!kind && kind !== 'todo',
    todo: kind === 'todo',
    underline: !!currentValue('underline'),
    size: !!currentValue('size'),
  };
  for (const b of $('toolbar').querySelectorAll('button[data-cmd]')) b.classList.toggle('on', !!on[b.dataset.cmd]);
  // color bars show the style at the caret
  const bar = (cmd, prefix, fallback) => {
    const v = currentValue(cmd);
    $('toolbar').querySelector(`[data-cmd="${cmd}"] .ind`).style.background = v ? `var(--${prefix}-${v})` : fallback;
  };
  bar('color', 't', 'var(--fg)');
  bar('highlight', 'h', 'var(--muted)');
  bar('underline', 't', 'var(--fg)');
}

/* Images: shrink before storing, so notes stay small */
async function fileToDataUrl(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMG / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';               // JPEG has no transparency
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  return c.toDataURL('image/jpeg', 0.82);
}

async function insertImage(file) {
  let url;
  try {
    url = await fileToDataUrl(file);
  } catch {
    toast('Ova slika se ne može učitati');
    return;
  }
  ensureCaret();
  document.execCommand('insertHTML', false, '<img src="' + url + '" alt=""><br>');
  markDirty();
}

/* ---------------- Google Drive sync (v1.7.0) ----------------
   Notes and folders are copied to the user's Google Drive and kept the same on every device.
   Login: Google OAuth 2.0 "authorization code" flow with PKCE, straight from the browser (no server).
   Permission: only drive.appdata = the app's own hidden folder on Drive ("appDataFolder"). The app cannot see
   any other file, and its files do not clutter "My Drive".
   Files: n_<id>.json (one note; a locked note stays encrypted, exactly as on the device), f_<id>.json (one folder),
   lock.json (PIN check, so every device uses the same PIN). Every file has small labels (appProperties):
   u = last edit, d = deleted at (a deleted note keeps an empty file for 60 days as a marker, so the delete
   reaches every device), l = locked.
   Drive gives each file a version number that grows with every change. A device remembers the versions it saw, so
   one listing of the folder shows what changed elsewhere; a fingerprint of each local note shows what changed here.
   If the same note changed on two devices, the newer edit wins. */

const GD_CLIENT_ID = '615336598398-p09ih54fbdod9gqiilbldn5ocouu5v0o.apps.googleusercontent.com';   // OAuth client (Google Cloud project "Biljeske")
const GD_AUTH = 'https://accounts.google.com/o/oauth2/v2/auth';
const GD_TOKEN = 'https://oauth2.googleapis.com/token';
const GD_SCOPE_DRIVE = 'https://www.googleapis.com/auth/drive.appdata';
const GD_SCOPES = 'openid email ' + GD_SCOPE_DRIVE;
const GD_API = 'https://www.googleapis.com/drive/v3';
const GD_UPLOAD = 'https://www.googleapis.com/upload/drive/v3';
const KEEP_DELETED = 60 * 864e5;       // deleted notes are remembered for 60 days
const CLOUD_POLL = 60000;              // while the app is open, look for changes from other devices every minute

function loadJSON(key, def) {
  try { return JSON.parse(loadPref(key, '')) ?? def; } catch { return def; }
}
const gdClientId = () => GD_CLIENT_ID || loadPref('gdClientId', '');
const gdSecret = () => loadPref('gdSecret', '');
const cloudRedirect = () => location.origin + location.pathname.replace(/index\.html$/, '');
const newSyncState = () => ({ items: {}, last: 0, sig: '', lockR: '', lockId: null, lockConflict: false });

let cloud = loadJSON('cloud', null);       // login: { refresh, access, exp, user, needsLogin }
let syncState = loadJSON('cloudSync', null) || newSyncState();
let syncBusy = false, syncAgain = false, syncTimer = null;
let syncDirty = true;                      // something changed here since the last sync
let syncStatus = '';                       // '' | sync | ok | offline | login | error
const cloudConnected = () => !!(cloud?.refresh && gdClientId());
const saveCloud = () => savePref('cloud', JSON.stringify(cloud));
const saveSyncState = () => savePref('cloudSync', JSON.stringify(syncState));
const sleep = ms => new Promise(r => setTimeout(r, ms));

function syncError(code, msg) {
  const e = new Error(msg || code);
  e.code = code;
  return e;
}

// any local change: sync a few seconds later (several quick changes go together)
function syncSoon(ms = 3000) {
  syncDirty = true;
  if (!cloudConnected() || cloud.needsLogin) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(cloudSync, ms);
}

/* ---- login ---- */

const b64url = bytes => toB64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

// goes to the Google sign-in page and comes back with ?code=…
async function cloudLogin() {
  const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
  const challenge = b64url(new Uint8Array(await crypto.subtle.digest('SHA-256', te.encode(verifier))));
  const state = b64url(crypto.getRandomValues(new Uint8Array(16)));
  savePref('cloudAuth', JSON.stringify({ verifier, state }));
  const p = new URLSearchParams({
    client_id: gdClientId(), redirect_uri: cloudRedirect(), response_type: 'code', scope: GD_SCOPES, state,
    code_challenge: challenge, code_challenge_method: 'S256',
    access_type: 'offline', prompt: 'consent',            // "offline" + consent: Google gives a lasting sign-in
  });
  if (cloud?.user) p.set('login_hint', cloud.user);
  await flushSave();
  location.assign(`${GD_AUTH}?${p}`);
}

async function tokenRequest(params) {
  const body = new URLSearchParams({ client_id: gdClientId(), ...params });
  if (gdSecret()) body.set('client_secret', gdSecret());
  const res = await fetch(GD_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw syncError(data.error || 'token', data.error_description);
  return data;
}

function saveTokens(t) {
  let user = cloud?.user || '';
  if (t.id_token) {
    try {
      const part = t.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const c = JSON.parse(td.decode(fromB64(part + '='.repeat((4 - part.length % 4) % 4))));
      user = c.email || c.name || user;
    } catch { /* keep the old name */ }
  }
  cloud = {
    refresh: t.refresh_token || cloud?.refresh,
    access: t.access_token,
    exp: Date.now() + ((t.expires_in || 3600) - 120) * 1000,
    user,
  };
  saveCloud();
}

// back from the Google page: ?code=…&state=… (or ?error=…)
async function cloudHandleRedirect() {
  const p = new URLSearchParams(location.search);
  if (!p.has('state') || !(p.has('code') || p.has('error'))) return;
  history.replaceState(null, '', location.pathname);       // clean address
  const auth = loadJSON('cloudAuth', null);
  try { localStorage.removeItem('cloudAuth'); } catch { /* ignore */ }
  if (!auth || auth.state !== p.get('state')) return;
  if (p.has('error')) {
    if (p.get('error') !== 'access_denied') toast('Prijava u Google nije uspjela');
    return;
  }
  // Google lets the user untick the Drive permission on its page
  if (p.has('scope') && !p.get('scope').split(' ').includes(GD_SCOPE_DRIVE)) {
    toast('Za sinkronizaciju označi pristup Google Driveu pri prijavi');
    return;
  }
  const before = cloud?.user;
  try {
    const t = await tokenRequest({
      grant_type: 'authorization_code', code: p.get('code'), redirect_uri: cloudRedirect(), code_verifier: auth.verifier,
    });
    if (!t.refresh_token && !cloud?.refresh) throw syncError('norefresh');
    saveTokens(t);
  } catch (e) {
    console.warn('Google login:', e);
    toast('Prijava u Google nije uspjela');
    return;
  }
  // another account = another Drive: start comparing from zero
  if (!before || before !== cloud.user) {
    syncState = newSyncState();
    saveSyncState();
  }
  toast('Google Drive je povezan');
}

async function accessToken() {
  if (!cloud?.refresh || cloud.needsLogin) throw syncError('login');
  if (cloud.access && Date.now() < cloud.exp) return cloud.access;
  try {
    saveTokens(await tokenRequest({ grant_type: 'refresh_token', refresh_token: cloud.refresh }));
    return cloud.access;
  } catch (e) {
    if (e.code === 'invalid_grant' || e.code === 'unauthorized_client') {
      cloud.needsLogin = true;
      cloud.access = null;
      saveCloud();
      throw syncError('login');
    }
    throw e;
  }
}

/* ---- Drive files ---- */

async function gapi(url, opts = {}, retry = 2) {
  const token = await accessToken();
  const res = await fetch(url, { ...opts, headers: { Authorization: 'Bearer ' + token, ...opts.headers } });
  if (res.status === 401 && retry) { cloud.exp = 0; return gapi(url, opts, retry - 1); }
  if ((res.status === 429 || res.status === 403 || res.status >= 500) && retry) {   // busy / rate limit: wait, try again
    if (res.status === 403 && !/rate|quota/i.test(await res.clone().text())) return res;
    await sleep((3 - retry) * 1500);
    return gapi(url, opts, retry - 1);
  }
  return res;
}
const httpError = res => syncError('http', 'Google Drive ' + res.status);

// every file in the app's folder: { id, name, version, appProperties }
async function gdList() {
  const files = [];
  let page = '';
  do {
    const q = new URLSearchParams({ spaces: 'appDataFolder', pageSize: '1000', fields: 'nextPageToken,files(id,name,version,appProperties)' });
    if (page) q.set('pageToken', page);
    const res = await gapi(`${GD_API}/files?${q}`);
    if (!res.ok) throw httpError(res);
    const d = await res.json();
    files.push(...(d.files || []));
    page = d.nextPageToken;
  } while (page);
  return files;
}

async function gdDownload(id) {
  const res = await gapi(`${GD_API}/files/${encodeURIComponent(id)}?alt=media`);
  if (res.status === 404) return null;
  if (!res.ok) throw httpError(res);
  return res.text();
}

// new file (no id) or new content for an existing one; returns { id, version }
async function gdUpload(id, name, text, props) {
  const meta = id ? { appProperties: props } : { name, parents: ['appDataFolder'], appProperties: props };
  const b = 'b' + crypto.randomUUID().replace(/-/g, '');
  const body = `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(meta)}\r\n` +
    `--${b}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${text}\r\n--${b}--`;
  const url = `${GD_UPLOAD}/files${id ? '/' + encodeURIComponent(id) : ''}?uploadType=multipart&fields=id,version`;
  const res = await gapi(url, { method: id ? 'PATCH' : 'POST', headers: { 'Content-Type': 'multipart/related; boundary=' + b }, body });
  if (!res.ok) throw httpError(res);
  return res.json();
}

async function gdDelete(id) {
  const res = await gapi(`${GD_API}/files/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!res.ok && res.status !== 404) throw httpError(res);
}

// runs `fn` for every item, a few at a time
async function inParallel(list, fn, n = 4) {
  let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, list.length) }, async () => {
    while (i < list.length) await fn(list[i++]);
  }));
}

/* ---- sync ---- */

async function fingerprint(rec) {
  const s = typeof rec === 'string' ? rec : JSON.stringify(rec, backupReplacer);
  const buf = await crypto.subtle.digest('SHA-256', te.encode(s));
  return toB64(new Uint8Array(buf, 0, 15));
}
const lockIdOf = l => (l && l.kind === 'pin' && l.salt ? toB64(new Uint8Array(l.salt)) : null);
const fileName = key => key[0] + '_' + key.slice(2) + '.json';
const storeOf = key => (key[0] === 'n' ? 'notes' : 'folders');

function cleanLock(l) {
  const bin = v => v instanceof Uint8Array;
  if (!l || l.kind !== 'pin' || !bin(l.salt) || !bin(l.check?.iv) || !bin(l.check?.data)) return null;
  return { id: 'lock', kind: 'pin', salt: l.salt, iterations: Number(l.iterations) || KDF_ITERATIONS, check: { iv: l.check.iv, data: l.check.data } };
}

// quick: only a listing of the folder (the minute-by-minute check); the full sync runs if anything changed
async function cloudSync(quick) {
  clearTimeout(syncTimer);
  syncTimer = null;
  if (!cloudConnected() || cloud.needsLogin) return;
  if (syncBusy) { syncAgain = true; return; }
  if (!navigator.onLine) { setSyncStatus('offline'); return; }
  syncBusy = true;
  setSyncStatus('sync');
  try {
    await syncOnce(quick);
    syncState.last = Date.now();
    saveSyncState();
    setSyncStatus('ok');
  } catch (e) {
    if (e.code !== 'login') console.warn('Google Drive sync:', e);
    syncDirty = true;
    setSyncStatus(e.code === 'login' ? 'login' : !navigator.onLine || e instanceof TypeError ? 'offline' : 'error');
  } finally {
    syncBusy = false;
    if (syncAgain) { syncAgain = false; syncSoon(800); }
  }
}

async function syncOnce(quick) {
  // one file per name; if two devices created the same file at once, the newer one counts and the other goes
  const files = new Map(), extra = [];
  for (const f of await gdList()) {
    const o = files.get(f.name);
    if (!o) files.set(f.name, f);
    else if (Number(f.version) > Number(o.version)) { extra.push(o); files.set(f.name, f); }
    else extra.push(f);
  }
  const signature = async () => fingerprint([...files.values()].map(f => f.name + ':' + f.version).sort().join('|'));
  if (quick && !syncDirty && (await signature()) === syncState.sig) return;     // nothing new anywhere
  syncDirty = false;

  const remote = {};
  for (const [name, f] of files) {
    const m = /^([nf])_(.+)\.json$/.exec(name);
    if (!m) continue;
    const p = f.appProperties || {};
    remote[m[1] + ':' + m[2]] = { r: String(f.version), id: f.id, u: Number(p.u) || 0, d: Number(p.d) || 0, l: p.l === '1' };
  }
  // an empty folder on Drive (first sync, or the app's data was deleted there): nothing counts as "deleted elsewhere"
  const seen = files.size ? syncState.items : {};

  const [notes, folders, localLockRec] = await Promise.all([getAll('notes'), getAll('folders'), getOne('meta', 'lock')]);
  const local = new Map([...notes.map(n => ['n:' + n.id, n]), ...folders.map(f => ['f:' + f.id, f])]);

  // PIN: locked notes can only be opened with the PIN they were locked with, so all devices need the same one
  const lockFile = files.get('lock.json');
  const localId = lockIdOf(localLockRec);
  let remoteLock = null, remoteId = null;
  if (lockFile) {
    if (lockFile.version === syncState.lockR && syncState.lockId === localId) remoteId = localId;
    else {
      const text = await gdDownload(lockFile.id);
      try { remoteLock = cleanLock(JSON.parse(text, backupReviver)); } catch { /* broken file: treat as none */ }
      remoteId = lockIdOf(remoteLock);
    }
  }
  const localLocked = notes.some(n => n.locked) || folders.some(f => f.locked);
  const remoteLocked = Object.values(remote).some(e => e.l && !e.d);
  let adoptLock = null, uploadLock = false, lockConflict = false;
  if (localId !== remoteId) {
    if (!remoteId) uploadLock = !!localId;
    else if (!localLocked) adoptLock = remoteLock;                // this device takes over the PIN from Drive
    else if (!remoteLocked && localId) uploadLock = true;
    else lockConflict = true;                                      // two different PINs: locked notes wait
  }

  const now = Date.now();
  const state = {};
  const uploads = [], downloads = [], deleteHere = [], deleteThere = [], prune = [];
  let later = false;                     // something was left for the next sync
  for (const key of new Set([...local.keys(), ...Object.keys(remote), ...Object.keys(seen)])) {
    const L = local.get(key), R = remote[key], S = seen[key];
    if (R?.d && !L && now - R.d > KEEP_DELETED) { prune.push(R); continue; }     // old delete marker: remove
    if ((current && key === 'n:' + current.id) || (lockConflict && (L?.locked || R?.l))) {
      if (S) state[key] = S;             // open in the editor / different PIN: next time
      later = true;
      continue;
    }
    const h = L ? await fingerprint(L) : null;
    const changedHere = L ? !S || S.h !== h : !!S && S.h !== null;
    const changedThere = R ? !S || R.r !== S.r : !!S && S.h !== null;
    if (!changedHere && !changedThere) { if (S) state[key] = S; continue; }
    let winner = changedHere ? 'here' : 'there';
    if (changedHere && changedThere) {
      if (!L) winner = R && !R.d ? 'there' : 'none';      // deleted here, edited there: keep the edit
      else if (!R || R.d) winner = 'here';                // edited here, deleted there: keep the edit
      else winner = (L.updated || 0) > (R.u || 0) ? 'here' : 'there';   // newer edit wins
    }
    if (winner === 'here') {
      if (L) uploads.push({ key, rec: L, h, id: R?.id });
      else if (R && !R.d) deleteThere.push({ key, id: R.id });
    } else if (winner === 'there') {
      if (R && !R.d) downloads.push({ key, R });
      else {
        if (L) deleteHere.push(key);
        if (R) state[key] = { r: R.r, h: null };
      }
    }
  }

  // download (nothing changes on the device yet)
  const got = [];
  await inParallel(downloads, async d => {
    const text = await gdDownload(d.R.id);
    if (text == null) return;                             // gone meanwhile: next time
    let item;
    try { item = JSON.parse(text, backupReviver)?.item; } catch { return; }
    const rec = d.key[0] === 'n' ? cleanNote(item) : cleanFolder(item);
    if (!rec || rec.id !== d.key.slice(2)) return;
    const h = await fingerprint(rec);
    const L = local.get(d.key);
    got.push({ key: d.key, rec, r: d.R.r, h, same: !!L && (await fingerprint(L)) === h });
  });

  // upload what changed here, and delete markers for notes deleted here
  const setFile = (name, f) => files.set(name, { ...(files.get(name) || { name }), id: f.id, version: f.version });
  await inParallel(uploads, async u => {
    const text = JSON.stringify({ app: 'biljeske', v: 1, item: u.rec }, backupReplacer);
    const f = await gdUpload(u.id, fileName(u.key), text, { u: String(u.rec.updated || now), d: '0', l: u.rec.locked ? '1' : '0' });
    setFile(fileName(u.key), f);
    state[u.key] = { r: String(f.version), h: u.h };
  });
  await inParallel(deleteThere, async x => {
    const f = await gdUpload(x.id, fileName(x.key), JSON.stringify({ app: 'biljeske', v: 1, deleted: now }), { u: '0', d: String(now), l: '0' });
    setFile(fileName(x.key), f);
    state[x.key] = { r: String(f.version), h: null };
  });
  if (uploadLock) {
    const f = await gdUpload(lockFile?.id, 'lock.json', JSON.stringify(localLockRec, backupReplacer), {});
    setFile('lock.json', f);
    syncState.lockR = String(f.version);
    syncState.lockId = localId;
  } else if (lockFile) {
    syncState.lockR = lockFile.version;
    syncState.lockId = adoptLock ? remoteId : localId === remoteId ? localId : syncState.lockId;
  }
  await inParallel([...prune, ...extra], async f => {
    await gdDelete(f.id).catch(() => {});
    for (const [name, x] of files) if (x.id === f.id) files.delete(name);
  });

  // apply on this device; a note edited here since the sync started is left for the next sync
  const check = [...got.map(g => g.key), ...deleteHere];
  const stillSame = new Set();
  for (const key of check) {
    const before = local.get(key);
    const now2 = await getOne(storeOf(key), key.slice(2));
    if (!before ? !now2 : now2 && (await fingerprint(now2)) === (await fingerprint(before))) stillSame.add(key);
  }
  let touched = false;
  await new Promise((res, rej) => {
    const t = db.transaction(['notes', 'folders', 'meta'], 'readwrite');
    for (const g of got) {
      if (!stillSame.has(g.key)) continue;
      state[g.key] = { r: g.r, h: g.h };
      if (g.same) continue;                       // the same content was here already
      t.objectStore(storeOf(g.key)).put(g.rec);
      touched = true;
    }
    for (const key of deleteHere) {
      if (!stillSame.has(key)) continue;
      t.objectStore(storeOf(key)).delete(key.slice(2));
      touched = true;
    }
    if (adoptLock) t.objectStore('meta').put(adoptLock);
    t.oncomplete = res;
    t.onerror = () => rej(t.error);
  });
  const gotKeys = new Set(got.map(g => g.key));
  for (const key of check) if (!stillSame.has(key) && seen[key]) state[key] = seen[key];
  for (const d of downloads) if (!gotKeys.has(d.key) && seen[d.key]) state[d.key] = seen[d.key];   // not downloaded: next time
  if (later || stillSame.size < check.length || got.length < downloads.length) syncDirty = true;

  syncState.items = state;
  syncState.lockConflict = lockConflict;
  syncState.sig = await signature();
  saveSyncState();
  if (touched) await afterRemoteChange();
}

// notes whose folder was deleted on another device go back to "Bilješke"; then the screen is refreshed
async function afterRemoteChange() {
  const ids = new Set((await getAll('folders')).map(f => f.id));
  const orphans = (await getAll('notes')).filter(n => n.folderId && !ids.has(n.folderId));
  if (orphans.length) {
    await runTransaction(['notes'], t => {
      for (const n of orphans) {
        const r = { ...n, folderId: null };
        if (r.lockedByFolder) delete r.lockedByFolder;    // stays locked with the PIN, like a single locked note
        t.objectStore('notes').put(r);
      }
    });
  }
  if (view === 'home' && !selecting) render();
}

/* ---- status and screens ---- */

function syncStatusText() {
  if (!cloudConnected()) return 'nije povezano';
  if (cloud.needsLogin || syncStatus === 'login') return 'prijavi se ponovno';
  if (syncStatus === 'sync') return 'sinkronizira…';
  if (syncStatus === 'offline') return 'nema mreže';
  if (syncStatus === 'error') return 'greška';
  if (!syncState.last) return 'povezano';
  const d = new Date(syncState.last);
  const sameDay = d.toDateString() === new Date().toDateString();
  return sameDay ? `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}` : formatDay(syncState.last);
}

function setSyncStatus(s) {
  syncStatus = s;
  for (const e of document.querySelectorAll('.sync-status')) {
    e.textContent = syncStatusText();
    e.classList.toggle('warn', s === 'login' || s === 'error');
  }
}

function openCloudSheet() {
  showSheet(sh => {
    const box = el('div', 'pw-form cloud-sheet');
    const head = el('h3', 'cloud-head');
    head.innerHTML = icon('cloud');
    head.append('Google Drive');
    box.append(head);

    if (!gdClientId() || !gdSecret()) {
      // the OAuth client is made once in Google Cloud (README); its ID and secret are pasted here
      box.append(el('p', null, GD_CLIENT_ID
        ? 'Za povezivanje upiši tajnu klijenta (Client secret) iz Google Clouda. Upisuje se jednom na svakom uređaju.'
        : 'Za povezivanje trebaju ID klijenta (Client ID) i tajna klijenta (Client secret) iz Google Clouda. Upute su u README-u na GitHubu.'));
      const id = el('input');
      id.placeholder = 'Client ID (…apps.googleusercontent.com)';
      id.value = gdClientId();
      const secret = el('input');
      secret.placeholder = 'Client secret (GOCSPX-…)';
      secret.value = gdSecret();
      for (const i of [id, secret]) { i.autocomplete = 'off'; i.spellcheck = false; i.autocapitalize = 'off'; }
      const err = el('p', 'error');
      const ok = el('button', null, 'Spremi');
      ok.type = 'button';
      ok.onclick = async () => {
        const v = id.value.trim(), s = secret.value.trim();
        if (!/^[\w-]+\.apps\.googleusercontent\.com$/.test(v)) { err.textContent = 'Client ID završava s .apps.googleusercontent.com'; return; }
        if (s.length < 10) { err.textContent = 'Upiši i Client secret.'; return; }
        savePref('gdClientId', v);
        savePref('gdSecret', s);
        await closeSheet();
        openCloudSheet();
      };
      const actions = el('div', 'actions');
      actions.append(ok);
      if (GD_CLIENT_ID) box.append(secret, err, actions);     // the ID is built in, only the secret is needed
      else box.append(id, secret, err, actions);
    } else if (!cloud?.refresh) {
      box.append(el('p', null, 'Bilješke i mape spremaju se u skriveni dio tvog Google Drivea koji vidi samo ova aplikacija, ' +
        'i ostaju iste na mobitelu i laptopu. Zaključane bilješke ostaju šifrirane i na Driveu.'));
      const go = el('button', 'wide-btn', 'Poveži Google Drive');
      go.type = 'button';
      go.onclick = () => cloudLogin();
      box.append(go);
    } else {
      const info = el('div', 'cloud-info');
      const who = el('div', 'cloud-line');
      who.append(el('span', null, 'Račun'), el('b', null, cloud.user || 'Google račun'));
      const st = el('div', 'cloud-line');
      st.append(el('span', null, 'Zadnja sinkronizacija'), el('b', 'sync-status', syncStatusText()));
      info.append(who, st);
      box.append(info);
      if (cloud.needsLogin) {
        box.append(el('p', null, 'Prijava je istekla ili je opozvana. Prijavi se ponovno da se bilješke nastave sinkronizirati.'));
        const go = el('button', 'wide-btn', 'Prijavi se ponovno');
        go.type = 'button';
        go.onclick = () => cloudLogin();
        box.append(go);
      }
      if (syncState.lockConflict)
        box.append(el('p', 'cloud-warn', 'Na Driveu su bilješke zaključane drugim PIN-om. Zaključane bilješke se ne sinkroniziraju dok PIN nije isti na svim uređajima.'));
    }
    sh.append(box);
    if (cloud?.refresh) {
      const items = [];
      if (!cloud.needsLogin) items.push({ icon: 'sync', label: 'Sinkroniziraj sada', onClick: async () => { await closeSheet(); await cloudSync(); toast(syncStatus === 'ok' ? 'Sinkronizirano' : 'Google Drive: ' + syncStatusText()); } });
      items.push({ icon: 'close', label: 'Odspoji Google Drive', danger: true, onClick: cloudDisconnect });
      sh.append(menuList(items));
    }
  });
}

async function cloudDisconnect() {
  const ok = await confirmSheet({
    title: 'Odspojiti Google Drive?',
    text: 'Bilješke ostaju na ovom uređaju i na Driveu, ali se više neće sinkronizirati. Možeš ga ponovno povezati kad god želiš.',
    confirmLabel: 'Odspoji',
    danger: true,
  });
  if (!ok) return;
  const token = cloud?.refresh;
  cloud = null;
  syncState = newSyncState();
  for (const k of ['cloud', 'cloudSync']) try { localStorage.removeItem(k); } catch { /* ignore */ }
  setSyncStatus('');
  toast('Google Drive je odspojen');
  // also withdraw the app's access at Google (only from this device's sign-in)
  if (token) fetch('https://oauth2.googleapis.com/revoke', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ token }) }).catch(() => {});
}

/* ---------------- Events ---------------- */

// home
$('newBtn').onclick = () => openEditor();
$('menuBtn').onclick = () => openDrawer();
$('allFoldersBtn').onclick = () => openAllFolders();
$('folderMenuBtn').onclick = () => openFolderMenu();
$('selClose').onclick = () => back();
$('selAll').onclick = () => selectAll();
$('selMenu').onclick = () => openSelectionMenu();
$('viewBtn').onclick = () => {
  viewMode = viewMode === 'grid' ? 'list' : 'grid';
  savePref('viewMode', viewMode);
  animateList = true;          // cards come in again in the new layout
  render();
};
$('searchBtn').onclick = () => {
  searchOpen = true;
  $('appbarMain').hidden = true;
  $('appbarSearch').hidden = false;
  $('tabsRow').hidden = true;
  $('search').focus();
  render();
  pushLayer(() => {
    searchOpen = false;
    query = '';
    $('search').value = '';
    $('appbarSearch').hidden = true;
    $('appbarMain').hidden = false;
    $('tabsRow').hidden = false;
    animateList = true;
    render();
  });
};
$('searchClose').onclick = () => back();
// wait for a short pause in typing, so the list is not rebuilt on every letter
let searchTimer = null;
$('search').addEventListener('input', e => {
  query = e.target.value;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 120);
});
$('scrim').onclick = () => back();
document.addEventListener('keydown', e => {
  if (pinOpen) {             // laptop: type the PIN with the keyboard
    if (/^[0-9]$/.test(e.key)) { e.preventDefault(); pinInput(e.key); }
    else if (e.key === 'Backspace') { e.preventDefault(); pinInput('del'); }
    else if (e.key === 'Escape') { e.preventDefault(); back(); }
    return;
  }
  if (e.key === 'Escape' && (sheetOpen || drawerOpen || selecting)) { e.preventDefault(); back(); }
});

// editor
$('doneBtn').onclick = () => back();
$('saveBtn').addEventListener('mousedown', e => e.preventDefault());   // keep the keyboard until the save is done
$('saveBtn').onclick = () => saveAndClose();
$('title').addEventListener('input', markDirty);
$('title').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); $('body').focus(); }
});

const bodyEl = $('body');
bodyEl.addEventListener('input', e => {
  // a new checklist item should start unchecked
  if (e.inputType === 'insertParagraph') selectionElement()?.closest('li')?.removeAttribute('data-checked');
  if ((e.inputType === 'insertText' || e.inputType === 'insertCompositionText') && !e.isComposing && /\s$/.test(e.data || '')) listShortcut();
  // clear leftover <br> so the placeholder shows again
  if (!bodyEl.textContent && !bodyEl.querySelector('img,li')) bodyEl.innerHTML = '';
  markDirty();
});

// tap on a checkbox toggles it
bodyEl.addEventListener('click', e => {
  const li = e.target.closest?.('ul.todo > li');
  if (!li || e.target !== li) return;
  const boxWidth = parseFloat(getComputedStyle(li).paddingLeft);
  if (e.clientX - li.getBoundingClientRect().left > boxWidth) return;
  e.preventDefault();
  if (li.dataset.checked === 'true') li.removeAttribute('data-checked');
  else li.dataset.checked = 'true';
  markDirty();
});

// Backspace at the start of a list item (beforeinput also works with phone keyboards, keydown often does not)
bodyEl.addEventListener('beforeinput', e => {
  if (e.inputType === 'deleteContentBackward') backspaceInList(e);
});
// laptop: Tab / Shift+Tab move list items a level deeper / back
bodyEl.addEventListener('keydown', e => {
  if (e.key !== 'Tab' || e.altKey || e.ctrlKey || e.metaKey) return;
  if (!selectionElement()?.closest('li')) return;
  e.preventDefault();
  indentList(!e.shiftKey);
});

// paste as plain text (keeps notes clean)
bodyEl.addEventListener('paste', e => {
  const text = e.clipboardData?.getData('text/plain');
  if (text == null) return;
  e.preventDefault();
  document.execCommand('insertText', false, text);
});

document.addEventListener('selectionchange', () => {
  if (view !== 'editor' || !selectionElement()) return;
  lastRange = getSelection().getRangeAt(0).cloneRange();
  updateToolbar();
});

// keep focus (and the on-screen keyboard) in the editor when tapping the tools
$('tools').addEventListener('mousedown', e => e.preventDefault());
$('penBtn').addEventListener('mousedown', e => e.preventDefault());
$('penBtn').onclick = () => showTools(true);
bodyEl.addEventListener('pointerdown', () => closePanel());
$('toolbar').addEventListener('click', e => {
  const b = e.target.closest('button[data-cmd]');
  if (b) runCmd(b.dataset.cmd);
});

$('imgInput').addEventListener('change', async e => {
  const file = e.target.files[0];
  e.target.value = '';
  if (file) await insertImage(file);
});

// save when the app goes to the background; after a longer pause close locked notes and locked folders
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState === 'hidden') {
    hiddenAt = Date.now();
    await flushSave();
    if (syncTimer) cloudSync();         // changes waiting for Google Drive go now
    return;
  }
  // back in the app: look for changes from other devices
  if (cloudConnected() && Date.now() - syncState.last > 20000) cloudSync(true);
  if (Date.now() - hiddenAt <= LOCK_AFTER_MS) return;
  if (view === 'editor' && currentKey) await back();
  if (openFolderId) {
    while (layers.length) await back();      // close sheets etc. on top of the folder
    closeOpenFolder();
    render();
  }
});
// last chance to save when the app is closed
window.addEventListener('pagehide', () => flushSave());

// move the toolbar and sheets above the on-screen keyboard (iOS)
if (window.visualViewport) {
  const vv = window.visualViewport;
  let lastKb = -1, kbFrame = 0;
  // runs at most once per frame and only writes when the value changes
  // (writing a CSS variable on <html> restyles the whole page)
  const updateKb = () => {
    if (kbFrame) return;
    kbFrame = requestAnimationFrame(() => {
      kbFrame = 0;
      const kb = Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop));
      if (kb === lastKb) return;
      lastKb = kb;
      document.documentElement.style.setProperty('--kb', kb + 'px');
    });
  };
  vv.addEventListener('resize', updateKb);
  vv.addEventListener('scroll', updateKb);
}

$('importInput').addEventListener('change', async e => {
  const files = [...e.target.files];
  e.target.value = '';
  if (files.length) await importFiles(files);
});

/* App updates: a new service worker takes over in the background.
   The page reloads itself when the user is on the list, not while writing. */
let updateReady = false;
function reloadIfUpdated() {
  if (updateReady && view === 'home' && !layers.length) {
    try { sessionStorage.setItem('justUpdated', '1'); } catch { /* ignore */ }
    location.reload();
  }
}
window.addEventListener('popstate', () => setTimeout(reloadIfUpdated, 300));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') reloadIfUpdated();
});

/* ---------------- Start ---------------- */

// v1.0 folders: brighter colors, and a creation time so new folders are sorted sensibly
async function migrateFolders() {
  for (const f of await getAll('folders')) {
    const i = OLD_COLORS.indexOf(f.color);
    if (i < 0 && f.created != null) continue;
    await put('folders', { ...f, color: i >= 0 ? COLORS[i] : f.color, created: f.created ?? 0 });
  }
}

(async () => {
  for (const e of document.querySelectorAll('[data-icon]')) e.innerHTML = icon(e.dataset.icon);
  buildPinPad();
  applySettings();
  db = await openDB();
  // ask the browser not to auto-delete our data when storage is low
  navigator.storage?.persist?.().catch(() => {});
  await migrateFolders();
  await cloudHandleRedirect();         // coming back from the Google sign-in page
  history.replaceState({ depth: 0 }, '');
  show('home');
  await render();
  await receiveShared();
  // Google Drive: sync now and then every minute while the app is open
  if (cloudConnected()) {
    if (cloud.needsLogin) { setSyncStatus('login'); toast('Google Drive: prijavi se ponovno (☰ → Google Drive)'); }
    else cloudSync();
  }
  setInterval(() => { if (document.visibilityState === 'visible') cloudSync(true); }, CLOUD_POLL);
  window.addEventListener('online', () => cloudSync());
  try {
    if (sessionStorage.getItem('justUpdated')) {
      sessionStorage.removeItem('justUpdated');
      toast('Aplikacija je ažurirana');
    }
  } catch { /* ignore */ }
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController) return;          // first install, nothing to update
      updateReady = true;
      reloadIfUpdated();
    });
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
