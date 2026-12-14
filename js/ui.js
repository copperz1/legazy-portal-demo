// Small shared helpers: safe HTML, dates, icons, photos, messages.

class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(String(s));
export const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const part = (v) => (v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(part).join('') : v instanceof Raw ? v.s : esc(v));
// Everything put into a html`` template is escaped unless it is itself html`` or raw().
export const html = (strings, ...values) => new Raw(strings.reduce((out, s, i) => out + s + (i < values.length ? part(values[i]) : ''), ''));

/* ---------- dates: plain local yyyy-mm-dd strings ---------- */
const pad = (n) => String(n).padStart(2, '0');
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const today = () => iso(new Date());
export const toDate = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
export const daysUntil = (s) => Math.round((toDate(s) - toDate(today())) / 864e5);
export const yearsSince = (s) => Math.floor(-daysUntil(s) / 365.25);
export const fmt = (s) => (s ? toDate(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Not recorded');
export const fmtShort = (s) => toDate(s).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
export const when = (s) => {
  const n = daysUntil(s);
  if (n === 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n === -1) return 'yesterday';
  const a = Math.abs(n);
  const text = a < 14 ? `${a} days` : a < 60 ? `${Math.round(a / 7)} weeks` : a < 730 ? `${Math.round(a / 30.4)} months` : `${Math.round(a / 365.25)} years`;
  return n > 0 ? `in ${text}` : `${text} ago`;
};
export const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
export const money = (n) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0 });
export const tel = (p) => 'tel:' + p.replace(/[^\d+]/g, '');
export const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- icons ---------- */
const paths = {
  phone: 'M5 4h4l1.5 5L8 10.5a12 12 0 0 0 5.5 5.5L15 13.5l5 1.5v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z',
  camera: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7',
  next: 'M9 5l7 7-7 7',
  back: 'M15 5l-7 7 7 7',
  home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4.5l3 2',
  wrench: 'M14.5 6.5a4 4 0 0 1 5-1l-2.5 2.5 1 2 2 .5 1-2.5a4 4 0 0 1-5.5 4.5L8 20l-4-4 7.5-7.5a4 4 0 0 1 3-2z',
  cart: 'M4 5h2l2 10h9l2-7H7M9 19.5h.01M16 19.5h.01',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.5 2.5-6 6-6s6 2.5 6 6M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5c2 .8 3 2.8 3 5.5',
  lock: 'M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 20h2',
  mail: 'M4 6h16v12H4zM4 7l8 6 8-6',
  pin: 'M12 21c4-5 6-8 6-11a6 6 0 1 0-12 0c0 3 2 6 6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  split: 'M3 5h6v14H3zM12 5h9v14h-9z',
  board: 'M4 5h16v14H4zM4 10h16M10 10v9',
};
export const icon = (name) => raw(`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[name]}"/></svg>`);

/* ---------- messages ---------- */
let toastTimer;
export function toast(text, undo) {
  const el = document.getElementById('toast');
  el.textContent = text;
  if (undo) {
    const b = document.createElement('button');
    b.textContent = 'Undo';
    b.onclick = () => { el.classList.remove('show'); undo(); };
    el.append(b);
  }
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), undo ? 10000 : 4200);
}
export function ask({ title, body, yes, no = 'Cancel' }) {
  const dlg = document.getElementById('dialog');
  dlg.innerHTML = html`<form method="dialog"><h2>${title}</h2><p>${body}</p>
    <div class="row"><button class="btn" value="yes">${yes}</button><button class="btn quiet" value="no">${no}</button></div></form>`;
  dlg.showModal();
  // Act on the click itself: the dialog's own close event can arrive most of a second later.
  return new Promise((done) => {
    dlg.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); dlg.close(); done(e.submitter?.value === 'yes'); });
    dlg.oncancel = () => done(false); // Escape key
  });
}

/* ---------- photos: shrink to a small JPEG before keeping them ---------- */
export async function shrinkPhoto(file, max = 1000) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k));
    c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.72);
  } finally {
    URL.revokeObjectURL(url);
  }
}
