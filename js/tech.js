// What the technician sees, laid out for a phone.
import { html, raw, icon, fmtShort, today, tel, daysUntil, plural } from './ui.js';
import { photo } from './art.js';
import { company } from '../companies/index.js';
import * as db from './store.js';
import { session } from './session.js';
import { plate, gallery, visitList, care, clock, address, isNew, unitPhotos, kindTag, kindText, techOptions } from './parts.js';
import { unitForm, visitForm } from './forms.js';
import { qrSvg } from './qr.js';

export const nav = [['home', 'My day', 'clock'], ['customers', 'Customers', 'users']];
const jobCard = (j) => {
  const p = db.property(j.propertyId);
  return html`<a class="job" href="#/tech/job/${j.id}"><p class="job-time">${/^\d/.test(j.time) ? clock(j.time) : j.time}</p><div><h3>${j.kind}</h3><p>${db.customer(p.customerId).name}</p><p class="meta">${kindText(p)}, ${address(p)}</p></div>${icon('next')}</a>`;
};
const homeView = () => {
  const jobs = db.jobsFor(session.techId);
  const now = jobs.filter((j) => daysUntil(j.date) <= 0);
  const later = jobs.filter((j) => daysUntil(j.date) > 0);
  return html`<div class="wrap page"><h1>${now.length ? `${plural(now.length, 'visit')} today` : 'No visits left today'}</h1>
    <label class="who">Signed in as <select data-change="tech">${techOptions(session.techId)}</select></label>
    <div class="jobs">${now.map(jobCard)}</div>
    ${later.length > 0 && html`<h2>Coming up</h2>${later.map((j) => html`<p class="day">${fmtShort(j.date)}</p><div class="jobs">${jobCard(j)}</div>`)}`}</div>`;
};

const unitRow = (u) => html`<a class="unit small" href="#/tech/unit/${u.id}">${photo(unitPhotos(u)[0], u)}<div><h3>${u.name}${isNew(u) && html`<span class="tag">New</span>`}</h3><p class="meta">${u.make} ${u.model}</p>${care(u)}</div></a>`;

// One address: who lives there, what is installed, what has been done. With a job, the job comes first.
function addressView(p, j) {
  const c = db.customer(p.customerId);
  const units = db.unitsAt(p.id);
  const from = j ? `job/${j.id}` : `property/${p.id}`;
  return html`<div class="wrap page"><a class="back" href="${j ? '#/tech/home' : '#/tech/customers'}">${icon('back')}${j ? 'My day' : 'Customers'}</a>
    <h1>${c.name}</h1><p class="where">${icon('pin')}${address(p)} ${kindTag(p)}</p><p class="where">${icon('phone')}<a href="${tel(c.phone)}">${c.phone}</a></p>
    ${j && html`<section class="panel"><h2>${j.kind}, ${/^\d/.test(j.time) ? clock(j.time) : j.time.toLowerCase()}</h2><p>${j.note}</p></section>`}
    ${p.access && html`<p class="staff">${icon('lock')}<span><b>Staff only.</b> ${p.access}</span></p>`}
    <div class="row grow"><a class="btn accent" href="#/tech/add/${from}">${icon('plus')}Add a unit</a>${units.length > 0 && html`<a class="btn" href="#/tech/log/${from}">${icon('wrench')}Log this visit</a>`}</div>
    <div class="two"><section><h2>${units.length ? plural(units.length, 'unit') : 'No units recorded'}</h2>${units.length ? html`<div class="units one">${units.map(unitRow)}</div>` : html`<p class="empty">Photograph each unit and its data plate, then add the details.</p>`}</section>
    <section><h2>What was done here</h2>${visitList(db.visitsAt([p.id]), { staff: true, empty: 'First visit. Nothing on record.' })}</section></div></div>`;
}
const jobView = (id) => { const j = db.job(id); return j && addressView(db.property(j.propertyId), j.status === 'scheduled' ? j : null); };
const propertyView = (id) => { const p = db.property(id); return p && addressView(p); };

const unitView = (id) => {
  const u = db.unit(id);
  if (!u || u.removed) return null;
  const p = db.property(u.propertyId);
  const link = `${location.origin}${location.pathname}#/tech/unit/${u.id}`;
  return html`<div class="wrap page"><a class="back" href="#/tech/property/${p.id}">${icon('back')}${address(p)}</a><h1>${u.name}</h1>
    <div class="two"><div>${gallery(u)}${plate(u)}</div><div class="stack"><section class="panel"><h2>Care</h2>${care(u)}
      <div class="row"><a class="btn accent" href="#/tech/log/property/${p.id}/${u.id}">${icon('wrench')}Log work</a><a class="btn quiet cross" href="#/customer/unit/${u.id}">See the customer's view</a></div></section>
      <details class="panel"><summary>${icon('qr')}QR sticker for this unit</summary><div class="sticker">${raw(qrSvg(link))}<div><strong>${company.name}</strong><p>${u.name}<br>Serial ${u.serial || 'not recorded'}</p><p class="sticker-phone">${company.phone}</p></div></div>
        <p class="hint">Stick it on the unit. Scanning it opens this page. In the demo it works on other devices for the sample units only.</p><button class="btn quiet" data-act="print">Print sticker</button></details>
      <section><h2>Work history</h2>${visitList(db.visitsFor(u.id), { staff: true, empty: 'No work recorded on this unit yet.' })}</section></div></div></div>`;
};

const place = (kind, id) => {
  const j = kind === 'job' ? db.job(id) : null;
  const p = db.property(j ? j.propertyId : id);
  return p && { j, p, back: `#/tech/${kind}/${id}` };
};
const addView = (kind, id) => {
  const at = place(kind, id);
  return at && html`<div class="wrap page narrow"><a class="back" href="${at.back}">${icon('back')}${db.customer(at.p.customerId).name}</a><h1>Add a unit</h1>
    <p class="where">${icon('pin')}${address(at.p)} ${kindTag(at.p)}</p>
    <p class="demo-help">Just looking? <button class="btn quiet" type="button" data-act="sample-unit">Fill in a sample unit</button></p>${unitForm(at.p, { back: at.back })}</div>`;
};
const logView = (kind, id, unitId) => {
  const at = place(kind, id);
  if (!at) return null;
  const checked = unitId ? [unitId] : db.unitsAt(at.p.id).filter((u) => at.j?.unitIds.includes(u.id) || (at.j && isNew(u))).map((u) => u.id);
  return html`<div class="wrap page narrow"><a class="back" href="${at.back}">${icon('back')}${db.customer(at.p.customerId).name}</a><h1>Log this visit</h1>
    <p class="demo-help">Just looking? <button class="btn quiet" type="button" data-act="sample-visit">Fill in a sample visit</button></p>
    ${visitForm(at.p, { job: at.j?.status === 'scheduled' ? at.j : null, checked, back: `#/tech/property/${at.p.id}` })}</div>`;
};

const customersView = () => html`<div class="wrap page"><h1>Customers</h1><input class="search" type="search" placeholder="Name, street or serial number" aria-label="Search customers" data-change="search">
  <div class="jobs" data-results>${db.state.properties.map((p) => {
    const c = db.customer(p.customerId);
    const units = db.unitsAt(p.id);
    return html`<a class="job" data-text="${[c.name, address(p), ...units.map((u) => `${u.serial} ${u.model} ${u.make}`)].join(' ').toLowerCase()}" href="#/tech/property/${p.id}"><div><h3>${c.name}</h3><p>${address(p)}</p><p class="meta">${kindText(p)}, ${plural(units.length, 'unit')}</p></div>${icon('next')}</a>`;
  })}</div><p class="empty" data-none hidden>No match.</p></div>`;

export const views = { home: homeView, job: jobView, property: propertyView, unit: unitView, add: addView, log: logView, customers: customersView };
