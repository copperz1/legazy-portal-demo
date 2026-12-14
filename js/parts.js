// Pieces shared by the customer, technician and office screens.
import { html, icon, fmt, fmtShort, when, tel, today, addDays, daysUntil } from './ui.js';
import { photo, TYPES, ZONES, KINDS } from './art.js';
import { company } from '../companies/index.js';
import * as db from './store.js';
import { draft } from './session.js';

export const unitPhotos = (u) => (u.photos?.length ? u.photos : [{ art: 'scene', caption: 'Drawing, no photo yet' }]);
export const clock = (t) => { const [h, m] = t.split(':').map(Number); return Number.isNaN(h) ? t : `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
export const timeText = (t) => (/^\d/.test(t) ? `at ${clock(t)}` : t === 'Any time' ? 'at any time' : `in the ${t.toLowerCase()}`);
export const address = (p) => `${p.address}, ${p.city}`;
// Read-only everywhere; the office changes it on the address page.
export const kindText = (p) => `${KINDS[p.kind] || KINDS.house}${p.label ? `, ${p.label.toLowerCase()}` : ''}`;
export const kindTag = (p) => html`<span class="kind">${kindText(p)}</span>`;
export const isNew = (u) => u.addedOn === today();
export const callLink = (cls = 'btn quiet') => html`<a class="${cls}" href="${tel(company.phone)}">${icon('phone')}Call ${company.phone}</a>`;

// The unit's details, laid out like the rating plate riveted to the equipment.
export function plate(u) {
  const cell = (k, v, wide) => html`<div class="${wide ? 'wide' : ''}"><dt>${k}</dt><dd>${v || 'Not recorded'}</dd></div>`;
  return html`<div class="plate"><p class="plate-make">${u.make || 'Unknown make'}<span>${TYPES[u.type]}</span></p><dl>
    ${cell('Model', u.model, true)}${cell('Serial', u.serial, true)}
    ${cell('Capacity', u.capacity)}${cell('Efficiency', u.efficiency)}${cell('Refrigerant', u.refrigerant)}${cell('Filter size', u.filter || 'None')}
    ${cell('Installed', fmt(u.installed))}${cell('Warranty until', fmt(u.warrantyUntil))}
    ${cell('Location', `${ZONES[u.zone]}${u.spot ? `, ${u.spot.charAt(0).toLowerCase()}${u.spot.slice(1)}` : ''}`, true)}</dl></div>`;
}

export const gallery = (u) => html`<div class="gallery">${unitPhotos(u).map((p, i) => html`<button class="${i ? '' : 'first'}" data-act="zoom" data-unit="${u.id}" data-i="${i}" aria-label="Enlarge: ${p.caption || 'photo'}">${photo(p, u)}</button>`)}</div>`;

export function visitItem(v, { staff, edit } = {}) {
  const units = v.unitIds.map(db.unit).filter(Boolean);
  return html`<li class="visit"><div class="visit-date"><strong>${fmt(v.date)}</strong><span>${when(v.date)}</span></div>
    <div class="visit-body"><h3>${v.kind}</h3><p class="meta">${db.tech(v.techId).name} · ${units.map((u) => `${u.name}${staff && u.removed ? ' (removed)' : ''}`).join(', ')}</p>
      <p>${v.summary}</p>
      ${v.tasks.length > 0 && html`<ul class="ticks">${v.tasks.map((t) => html`<li>${icon('check')}${t}</li>`)}</ul>`}
      ${v.parts && html`<p class="meta">Parts: ${v.parts}</p>`}
      ${v.photos.length > 0 && html`<div class="thumbs">${v.photos.map((p, i) => html`<button data-act="zoom" data-visit="${v.id}" data-i="${i}" aria-label="Enlarge: ${p.caption || 'photo'}">${photo(p, units[0])}</button>`)}</div>`}
      ${staff && v.staffNote && html`<p class="staff">${icon('lock')}<span><b>Staff only.</b> ${v.staffNote}</span></p>`}
      ${staff && v.edited && html`<p class="meta">Corrected by the office ${when(v.edited)}</p>`}
      ${edit && html`<div class="tools"><a class="btn small" href="#/office/visit/${v.id}">Edit</a><button class="btn small" data-act="remove-visit" data-id="${v.id}">Delete</button></div>`}
    </div></li>`;
}
export const visitList = (list, { staff = false, edit = false, empty }) => (list.length ? html`<ul class="visits">${list.map((v) => visitItem(v, { staff, edit }))}</ul>` : html`<p class="empty">${empty}</p>`);

export function careLines(u) {
  const next = db.nextJobFor(u);
  const lines = [];
  if (next) lines.push(['ok', `Visit booked for ${daysUntil(next.date) < 2 ? when(next.date) : fmtShort(next.date)}`]);
  else if (u.nextService) lines.push([daysUntil(u.nextService) < 0 ? 'late' : 'ok', daysUntil(u.nextService) < 0 ? `Maintenance was due ${when(u.nextService)}` : `Maintenance due ${when(u.nextService)}`]);
  const f = db.filterDue(u);
  if (f) lines.push([daysUntil(f) < 0 ? 'late' : daysUntil(f) < 15 ? 'soon' : 'ok', daysUntil(f) < 0 ? `Filter was due ${when(f)}` : `Filter change due ${when(f)}`]);
  return lines;
}
export const care = (u) => html`<ul class="care">${careLines(u).map(([k, t]) => html`<li class="${k}">${t}</li>`)}</ul>`;

export const draftThumbs = () => html`${draft.photos.map((p, i) => html`<div class="thumb">${photo(p, draft.unit)}<button type="button" data-act="drop-photo" data-i="${i}" aria-label="Remove photo ${i + 1}">Remove</button></div>`)}`;
export const photoField = (hint) => html`<fieldset class="photos"><legend>Photos</legend><p class="hint">${hint}</p>
  <div class="thumbs" data-drafts>${draftThumbs()}</div>
  <label class="btn quiet file">${icon('camera')}Take or choose photos<input type="file" accept="image/*" multiple data-change="photos"></label></fieldset>`;
export const field = (label, control, hint) => html`<label class="field"><span>${label}</span>${control}${hint && html`<small>${hint}</small>`}</label>`;
export const options = (list, chosen) => list.map(([v, t]) => html`<option value="${v}"${v === chosen ? html` selected` : ''}>${t}</option>`);
export const unitChecks = (units, checked) => html`<div class="checks">${units.map((u) => html`<label><input type="checkbox" name="unitIds" value="${u.id}"${checked.includes(u.id) ? html` checked` : ''}><span>${u.name}<small>${u.make} ${u.model}</small></span></label>`)}</div>`;
export const nextDue = () => addDays(today(), Math.round(company.serviceEvery * 30.4));
export const techOptions = (chosen) => options([...db.technicians(), ...(chosen && !db.technicians().some((t) => t.id === chosen) ? [db.tech(chosen)] : [])].map((t) => [t.id, t.name]), chosen);
