// Page frame, navigation, and everything that happens on a click or a form.
import { html, icon, toast, ask, shrinkPhoto, tel, today, addDays, fmtShort } from './ui.js';
import { photo } from './art.js';
import { company, isDefaultCompany } from '../companies/index.js';
import * as db from './store.js';
import { session, saveSession, draft, clearDraft } from './session.js';
import { draftThumbs, unitPhotos, nextDue } from './parts.js';
import { jobUnits } from './forms.js';
import { homePicture } from './art.js';
import * as customer from './customer.js';
import * as tech from './tech.js';
import * as office from './office.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const embedded = params.has('embed'); // shown inside the side-by-side view
const areas = { customer, tech, office };
const areaNames = { customer: 'Customer', tech: 'Technician', office: 'Office' };

/* ---------- branding ---------- */
const root = document.documentElement;
const lum = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)).reduce((n, c, i) => n + c * [0.2126, 0.7152, 0.0722][i], 0);
const onAccent = 1.05 / (lum(company.colors.accent) + 0.05) >= 4.5 ? '#ffffff' : '#1d0c2b';
for (const [k, v] of Object.entries({ brand: company.colors.brand, dark: company.colors.dark, accent: company.colors.accent, 'on-accent': onAccent })) root.style.setProperty(`--${k}`, v);
const logo = company.logo ? html`<img src="${company.logo}" alt="${company.name}">` : html`<span class="wordmark">${company.name}</span>`;

/* ---------- walk-through ---------- */
const steps = () => [
  ['unit', 'Add a unit as the technician', 'Open the 9:00 visit, add the new mini split, and use sample details or your own photos.', '#/tech/add/job/j1'],
  ['visit', 'Log the work', 'Tick what was done, write a line for the customer and a private note for staff.', db.job('j1')?.status === 'scheduled' ? '#/tech/log/job/j1' : '#/tech/log/property/p1'],
  ['seen', 'Look at it as the customer', 'The new unit and the visit are in the customer’s portal. The private note is not.', '#/customer/home'],
  ['request', 'Ask for service', 'Send a request from the customer’s side.', '#/customer/request'],
  ['schedule', 'Book it from the office', 'The request is on the office dashboard. Pick a technician and a time.', '#/office/home'],
  ['fix', 'Correct something from the office', 'Change a serial number, move a booked visit or rewrite a summary. Everyone sees the correction.', db.state.tour.unit && db.unit(db.state.tour.unit) && !db.unit(db.state.tour.unit).removed ? `#/office/unit/${db.state.tour.unit}` : '#/office/unit/u1'],
];
const nextStep = () => { const list = steps(); const i = list.findIndex(([k]) => !db.state.tour[k]); return i < 0 ? null : { n: i + 1, of: list.length, title: list[i][1], href: list[i][3] }; };

/* ---------- pages that belong to no one role ---------- */
const welcome = () => html`<main class="welcome"><section class="cover"><div class="cover-text"><div class="cover-logo">${logo}</div>
      <h1>A portal for every unit you service</h1>
      <p>Technicians record the equipment and the work on site. Customers see it at home, ask for service and order filters. The office sees all of it.</p>
      <div class="row"><a class="btn accent" href="#/both">${icon('split')}See both sides at once</a><a class="btn ghost" href="#/customer/home">Start as a customer</a></div></div>
    ${company.photo ? html`<img class="cover-photo" src="${company.photo.src}" alt="${company.photo.alt}">` : html`<div class="cover-photo picture">${homePicture(db.property('p1'), db.unitsAt('p1'), (u) => `#/customer/unit/${u.id}`)}</div>`}</section>
  <section class="wrap doors">${[['customer', 'Customer', 'See your units, their history and what is due. Request a visit or order a filter.'], ['tech', 'Technician', 'Open today’s visits, photograph a unit, record its details and log the work.'], ['office', 'Office', 'Answer requests, run the schedule, see who to call, and correct anything in the records.']].map(([a, t, d]) => html`<a href="#/${a}/home"><h2>${t}</h2><p>${d}</p><span>Open ${icon('next')}</span></a>`)}</section>
  <section class="wrap tour"><h2>A five minute walk-through</h2><ol>${steps().map(([k, t, d, href], i) => html`<li class="${db.state.tour[k] ? 'done' : ''}"><a href="${href}"><span class="num">${db.state.tour[k] ? icon('check') : i + 1}</span><div><h3>${t}</h3><p>${d}</p></div></a></li>`)}</ol></section>
  <section class="wrap fine"><h2>What to know about this demo</h2><p>The customers, technicians, units and prices are made up. What you add stays in your browser, so nobody else sees it and nothing is sent to ${company.name}. The finished portal would add a private sign-in for each person, shared records across devices, and email or text reminders.</p></section></main>`;

const both = () => {
  const src = (hash) => { const q = new URLSearchParams(params); q.set('embed', '1'); return `${location.pathname}?${q}${hash}`; };
  return html`<main class="both"><p class="both-help"><b>Try it:</b> on the phone, tap “Add a unit”, fill in the sample and save. Watch it appear in the home on the right.</p>
    <figure class="phone"><figcaption>Technician’s phone</figcaption><iframe title="Technician’s phone" src="${src('#/tech/job/j1')}"></iframe></figure>
    <figure class="screen"><figcaption>Customer’s computer</figcaption><iframe title="Customer’s computer" src="${src('#/customer/home')}"></iframe></figure></main>`;
};

/* ---------- frame ---------- */
const demoBar = (area) => {
  const step = nextStep();
  const tab = (href, text, on) => html`<a href="${href}"${on ? html` aria-current="page"` : ''}>${text}</a>`;
  return html`<div class="demo-bar"><a class="demo-name" href="#/">Demo, sample data</a><nav aria-label="Demo views">${Object.entries(areaNames).map(([a, t]) => tab(`#/${a}/home`, t, area === a))}${tab('#/both', 'Side by side', area === 'both')}</nav>
    ${step && area ? html`<a class="demo-next" href="${step.href}">Step ${step.n} of ${step.of}: ${step.title}</a>` : html`<span class="demo-next">${step ? '' : 'Walk-through finished'}</span>`}
    <button data-act="start-over">Start over</button></div>`;
};
const frame = (area, page, body) => {
  const items = areas[area].nav;
  const links = items.map(([p, t, i]) => html`<a href="#/${area}/${p}"${p === page ? html` aria-current="page"` : ''}>${icon(i)}<span>${t}</span></a>`);
  return html`<header class="top ${area}"><div class="wrap"><a class="logo" href="#/${area}/home">${logo}</a><nav class="main-nav" aria-label="${areaNames[area]} pages">${links}</nav>
    ${area === 'customer' ? html`<a class="top-call" href="${tel(company.phone)}" aria-label="Call ${company.phone}">${icon('phone')}<span>${company.phone}</span></a>` : html`<span class="role">${areaNames[area]}</span>`}</div></header>
    <main class="area-${area}">${body}</main>`;
};

const belongsTo = { unit: { customer: 'home', tech: 'customers', office: 'customers' }, customer: { office: 'customers' }, new: { office: 'customers' }, edit: { office: 'customers' }, address: { office: 'customers' }, visit: { office: 'customers' }, property: { tech: 'customers', office: 'customers' }, job: { tech: 'home', office: 'schedule' }, book: { office: 'schedule' }, add: { tech: 'home', office: 'customers' }, log: { tech: 'home', office: 'customers' } };
let dirty = false;
let shownHash = null;

function render(keepPlace) {
  const [area = '', page = 'home', ...args] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  let out;
  let title = 'Demo';
  if (areas[area]) {
    if (area === 'customer' && db.state.tour.unit && (page === 'home' || page === 'unit') && !keepPlace && !embedded) db.state.tour.seen || queueMicrotask(() => db.markTour('seen'));
    const view = Object.hasOwn(areas[area].views, page) && areas[area].views[page];
    const body = (view && view(...args)) || html`<div class="wrap page"><h1>This page is not here anymore</h1><p>It may have been cleared when the demo was started over.</p><a class="btn" href="#/${area}/home">Go back</a></div>`;
    saveSession();
    out = html`${!embedded && demoBar(area)}${frame(area, belongsTo[page]?.[area] || page, body)}`;
    title = areaNames[area];
  } else if (area === 'both' && !embedded) out = html`${demoBar('both')}${both()}`;
  else out = html`${demoBar('')}${welcome()}`;

  const y = scrollY;
  app.innerHTML = out;
  document.title = `${title} · ${company.name} portal demo`;
  document.body.className = `${embedded ? 'embed ' : ''}${areas[area] ? 'has-tabs' : ''}`;
  dirty = false;
  if (keepPlace) scrollTo(0, y);
  else {
    scrollTo(0, 0);
    if (shownHash !== null) { const h = app.querySelector('main h1'); h?.setAttribute('tabindex', '-1'); h?.focus({ preventScroll: true }); }
  }
  shownHash = location.hash;
}
addEventListener('hashchange', () => { clearDraft(); render(false); });

// Data changed. From this page: redraw in place. From the other half of the screen or another tab:
// redraw too, unless someone is in the middle of a form or the side-by-side frame would reload.
let known = new Set(db.state.units.map((u) => u.id));
let knownVisits = db.state.visits.length;
db.onChange((source) => {
  const onBoth = location.hash.startsWith('#/both');
  if (source === 'elsewhere' && (dirty || onBoth)) { if (onBoth) refreshBar(); return; }
  render(true);
  if (source === 'elsewhere' && location.hash.startsWith('#/customer')) {
    const fresh = db.state.units.filter((u) => !known.has(u.id) && db.property(u.propertyId)?.customerId === session.customerId);
    if (fresh.length) toast(`Your technician added ${fresh[0].name}`);
    else if (db.state.visits.length > knownVisits) toast('A new visit was added to your history');
  }
  known = new Set(db.state.units.map((u) => u.id));
  knownVisits = db.state.visits.length;
});
const refreshBar = () => { const bar = app.querySelector('.demo-bar'); if (bar) bar.outerHTML = demoBar('both'); };
const go = (hash) => { if (location.hash === hash) render(false); else location.hash = hash; };

/* ---------- clicks ---------- */
const acts = {
  property: ({ id }) => { session.propertyId = id; saveSession(); render(true); },
  'filter-changed': ({ id }) => { db.filterChanged(id); toast('Noted. We will remind you when the next change is due.'); },
  cart: ({ sku, n, go: next }) => {
    session.cart[sku] = Math.max(0, (session.cart[sku] || 0) + Number(n));
    if (!session.cart[sku]) delete session.cart[sku];
    saveSession();
    if (next) go('#/customer/shop'); else render(true);
  },
  order: () => {
    db.addOrder(session.customerId, Object.entries(session.cart).map(([sku, qty]) => ({ sku, qty })));
    session.cart = {};
    saveSession();
    render(true);
    toast('Order request sent. The office will confirm it.');
  },
  'order-status': ({ id, to }) => undoable(() => db.updateOrder(id, { status: to }), { confirmed: 'Order confirmed. The customer can see that.', declined: 'Order declined. The customer can see that.', new: 'Order is back on the dashboard.' }[to]),
  'order-qty': ({ id, sku, n }) => {
    const items = db.state.orders.find((o) => o.id === id).items.map((i) => (i.sku === sku ? { ...i, qty: i.qty + Number(n) } : i)).filter((i) => i.qty > 0);
    if (items.length) db.updateOrder(id, { items });
  },
  'remove-unit': ({ id, go: next }) => {
    const u = db.unit(id);
    return sure({ title: `Delete ${u.name}?`, body: 'It disappears for the customer and the technicians. Past visits stay on record, and you can bring the unit back from the customer’s page.', yes: 'Delete unit' }, () => { undoable(() => db.removeUnit(id), `${u.name} is deleted.`); if (next) go(next); });
  },
  'restore-unit': ({ id }) => { db.restoreUnit(id); toast(`${db.unit(id).name} is back.`); },
  'remove-visit': ({ id, go: next }) => sure({ title: 'Delete this visit?', body: 'It is removed from the history that the customer and the technicians see.', yes: 'Delete visit' }, () => { undoable(() => db.removeVisit(id), 'Visit deleted.'); if (next) go(next); }),
  'cancel-job': ({ id, go: next }) => {
    const j = db.job(id);
    const c = db.customer(db.property(j.propertyId).customerId);
    return sure({ title: 'Cancel this visit?', body: j.requestId ? `${c.name} asked for this visit. The request goes back to your waiting list, where you can book another time or close it.` : `It is removed from the schedule and from ${c.name}’s portal.`, yes: 'Cancel visit', no: 'Keep it' }, () => { undoable(() => db.cancelJob(id), 'Visit cancelled.'); if (next) go(next); });
  },
  'remove-customer': ({ id }) => {
    const c = db.customer(id);
    return sure({ title: `Delete ${c.name}?`, body: `This also deletes their ${db.unitsOf(id).length} units, all visits, bookings and orders.`, yes: 'Delete customer' }, () => { undoable(() => db.removeCustomer(id), `${c.name} is deleted.`); go('#/office/customers'); });
  },
  'remove-property': ({ id }) => {
    const p = db.property(id);
    return sure({ title: `Delete ${p.address}?`, body: 'This also deletes the units, visits and bookings at this address.', yes: 'Delete address' }, () => { undoable(() => db.removeProperty(id), 'Address deleted.'); go(`#/office/customer/${p.customerId}`); });
  },
  'call-later': ({ key, until }) => undoable(() => db.setCall(key, { status: 'later', until }), `You will see it again ${fmtShort(until)}.`),
  'call-reset': ({ key }) => db.setCall(key, null),
  'remove-technician': ({ id }) => {
    const t = db.tech(id);
    const n = db.booked().filter((j) => j.techId === id).length;
    if (n) throw new Error(`${t.name} still has ${n === 1 ? 'a booked visit' : `${n} booked visits`}. Give ${n === 1 ? 'it' : 'them'} to someone else on the schedule first.`);
    if (db.technicians().length < 2) throw new Error('Keep at least one technician.');
    undoable(() => db.saveSettings({ technicians: company.technicians.map((x) => (x.id === id ? { ...x, left: true } : x)) }), `${t.name} is removed. Past visits keep the name.`);
    if (session.techId === id) { session.techId = db.technicians()[0].id; saveSession(); }
  },
  'remove-product': ({ sku }) => undoable(() => db.saveSettings({ products: company.products.filter((x) => x.sku !== sku), oldProducts: [...(db.state.settings.oldProducts || []), db.product(sku)] }), 'Product deleted.'),
  'view-as': ({ id }) => { session.customerId = id; session.propertyId = null; session.cart = {}; saveSession(); go('#/customer/home'); },
  'drop-photo': ({ i }) => { draft.photos.splice(Number(i), 1); showDrafts(); dirty = true; },
  print: () => print(),
  zoom: ({ unit, visit, i }) => {
    const v = visit && db.state.visits.find((x) => x.id === visit);
    const u = db.unit(v ? v.unitIds[0] : unit);
    const p = (v ? v.photos : unitPhotos(u))[Number(i)];
    const dlg = document.getElementById('dialog');
    dlg.innerHTML = html`<form method="dialog" class="zoom">${photo(p, u)}<div class="row"><p>${p.caption || 'Photo'}</p><button class="btn quiet">Close</button></div></form>`;
    dlg.showModal();
  },
  'start-over': async () => {
    if (!(await ask({ title: 'Start the demo over?', body: 'This clears the units, visits and requests you added in this browser and brings back the sample data.', yes: 'Start over' }))) return;
    Object.assign(session, { customerId: 'c1', propertyId: null, techId: 't1', filterTech: '', cart: {} });
    saveSession();
    db.startOver();
    if (location.hash === '#/both') render(false); else go('#/');
    toast('The demo is back to the start.');
  },
  'sample-unit': () => {
    const f = app.querySelector('form[data-form=unit]');
    const kind = db.property(f.elements.propertyId.value)?.kind;
    const v = { type: 'minisplit', name: 'Home office mini split', make: company.brands.includes('Comforstar') ? 'Comforstar' : 'Carrier', model: 'CSW12-21S', serial: `24${String(Date.now()).slice(-8)}`, capacity: '12,000 BTU', efficiency: '21 SEER2', refrigerant: 'R-32', zone: 'main', spot: kind === 'condo' ? 'Above the bedroom door' : 'Above the desk', installed: addDays(today(), -45), warrantyUntil: addDays(today(), 3605), filter: '', nextService: nextDue() };
    for (const [k, x] of Object.entries(v)) f.elements[k].value = x;
    draft.unit = v;
    draft.photos = [{ art: 'scene', caption: 'The unit' }, { art: 'plate', caption: 'Data plate' }, ...draft.photos.filter((p) => p.src)];
    showDrafts();
    dirty = true;
    f.querySelector('button.accent').scrollIntoView({ block: 'center' });
  },
  'sample-visit': () => {
    const f = app.querySelector('form[data-form=visit]');
    const boxes = [...f.querySelectorAll('[name=unitIds]')];
    if (!boxes.some((b) => b.checked)) boxes.forEach((b) => { b.checked = true; });
    f.querySelectorAll('[name=tasks]').forEach((b) => { b.checked = ['Replaced filter', 'Cleaned condenser coil', 'Cleared condensate drain', 'Checked storm tie-downs'].includes(b.value); });
    f.elements.parts.value = 'Filter, run capacitor 45/5';
    f.elements.summary.value = 'Maintenance done on all units. Changed the filter, washed the outdoor coil and cleared the drain line. Cooling is normal.';
    f.elements.staffNote.value = 'Swapped the weak capacitor noted last time. Check the drain slope on the new unit next visit.';
    draft.photos = [{ art: 'filter', caption: 'The filter we took out' }, ...draft.photos.filter((p) => p.src)];
    showDrafts();
    dirty = true;
    f.querySelector('button.accent').scrollIntoView({ block: 'center' });
  },
};
// Changes that can be taken back for a few seconds.
function undoable(doIt, text) {
  const before = db.snapshot();
  doIt();
  toast(text, () => { db.putBack(before); toast('Put back.'); });
}
const sure = async (question, then) => { if (await ask(question)) then(); };
const showDrafts = () => { const el = app.querySelector('[data-drafts]'); if (el) el.innerHTML = draftThumbs(); };
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el && acts[el.dataset.act]) attempt(() => acts[el.dataset.act](el.dataset));
});
const attempt = (fn) => { try { const r = fn(); r?.catch?.((err) => toast(err.message)); return true; } catch (err) { toast(err.message); return false; } };

/* ---------- fields that act as you use them ---------- */
const changes = {
  tech: (el) => { session.techId = el.value; saveSession(); render(true); },
  'filter-tech': (el) => { session.filterTech = el.value; saveSession(); render(true); },
  'job-address': (el) => { app.querySelector('[data-job-units]').innerHTML = jobUnits(el.value, []); },
  photos: async (el) => {
    const files = [...el.files];
    el.value = '';
    let bad = 0;
    for (const file of files) {
      try { draft.photos.push({ src: await shrinkPhoto(file), caption: 'Photo from the visit' }); } catch { bad += 1; }
    }
    showDrafts();
    dirty = true;
    if (bad) toast(`${bad === 1 ? 'One photo' : `${bad} photos`} could not be read. Try a JPEG or PNG.`);
  },
  search: (el) => {
    const q = el.value.trim().toLowerCase();
    let hits = 0;
    app.querySelectorAll('[data-results] > a').forEach((a) => { a.hidden = !a.dataset.text.includes(q); hits += !a.hidden; });
    app.querySelector('[data-none]').hidden = hits > 0;
  },
};
document.addEventListener('input', (e) => {
  if (e.target.closest('form[data-form]')) dirty = true;
  if (e.target.dataset.change === 'search') changes.search(e.target);
});
document.addEventListener('change', (e) => { const c = e.target.dataset.change; if (c && c !== 'search') changes[c]?.(e.target); });

/* ---------- forms ---------- */
const forms = {
  unit: (f, d) => {
    const { id, back, filterEvery, ...rest } = d;
    const data = { ...rest, filterEvery: Number(filterEvery), photos: [...draft.photos] };
    if (id) {
      undoable(() => db.updateUnit(id, data), `${data.name} is updated for everyone.`);
      clearDraft();
      go(`#/office/customer/${db.property(data.propertyId).customerId}`);
      return;
    }
    const u = db.addUnit({ ...data, filterChanged: rest.filter ? today() : '' });
    clearDraft();
    go(back);
    toast(`${u.name} is saved. The customer can see it now.`);
  },
  visit: (f, d, all) => {
    if (!all('unitIds').length && f.querySelector('[name=unitIds]')) throw new Error('Choose at least one unit.');
    const data = { unitIds: all('unitIds'), date: d.date || today(), techId: d.techId || session.techId, kind: d.kind, tasks: all('tasks'), parts: d.parts, summary: d.summary, staffNote: d.staffNote, photos: [...draft.photos] };
    if (d.id) {
      undoable(() => db.updateVisit(d.id, data), 'Visit corrected for everyone.');
      clearDraft();
      go(d.back);
      return;
    }
    db.addVisit({ propertyId: d.propertyId, ...data, nextService: d.nextService }, d.jobId);
    clearDraft();
    go(d.back);
    toast('Visit saved. The customer sees the summary, not the staff note.');
  },
  request: (f, d, all) => {
    db.addRequest({ customerId: session.customerId, propertyId: d.propertyId, unitIds: all('unitIds'), kind: d.kind, date: d.date, time: d.time, message: d.message });
    go('#/customer/home');
    toast('Request sent. You will see the visit here once the office books it.');
  },
  schedule: (f, d) => {
    const r = db.request(d.requestId);
    db.schedule({ propertyId: r.propertyId, unitIds: r.unitIds, kind: r.kind, techId: d.techId, date: d.date, time: d.time, note: r.message || 'Requested by the customer.' }, r.id);
    toast(`Booked. ${db.tech(d.techId).name} and the customer can both see it.`);
  },
  job: (f, d, all) => {
    const data = { propertyId: d.propertyId, unitIds: all('unitIds'), kind: d.kind, techId: d.techId, date: d.date, time: d.time, note: d.note };
    const text = `${data.kind}, ${fmtShort(d.date)}, with ${db.tech(d.techId).name}.`;
    if (d.id) undoable(() => db.updateJob(d.id, { ...data, sample: false }), `Visit changed: ${text}`);
    else { db.schedule(data, '', d.callKey); toast(`Booked: ${text}`); }
    go(d.back);
  },
  'close-request': (f, d) => undoable(() => db.closeRequest(d.id, d.reply), 'Request closed. The customer can see that.'),
  'call-later': (f, d) => undoable(() => db.setCall(d.key, { status: 'later', until: d.until, note: d.note }), `You will see it again ${fmtShort(d.until)}.`),
  'call-no': (f, d) => undoable(() => db.setCall(d.key, { status: 'no', note: d.note, on: today() }), 'Marked as not wanted.'),
  'edit-customer': (f, { id, ...d }) => { undoable(() => db.updateCustomer(id, d), 'Customer updated.'); go(`#/office/customer/${id}`); },
  property: (f, { id, ...d }) => {
    const to = id ? db.property(id).customerId : d.customerId;
    if (id) undoable(() => db.updateProperty(id, d), 'Address updated for everyone.'); else { db.addProperty(d); toast('Address added.'); }
    go(`#/office/customer/${to}`);
  },
  technician: (f, d) => {
    const list = company.technicians;
    undoable(() => db.saveSettings({ technicians: d.id ? list.map((t) => (t.id === d.id ? { ...t, name: d.name } : t)) : [...list, { id: `t${Date.now().toString(36)}`, name: d.name }] }), d.id ? 'Name saved.' : `${d.name} is added.`);
  },
  product: (f, d) => {
    const x = { ...(d.sku ? db.product(d.sku) : { sku: `P${Date.now().toString(36)}`, art: d.size ? 'filter' : 'box' }), name: d.name, price: Number(d.price), size: d.size, note: d.note };
    undoable(() => db.saveSettings({ products: d.sku ? company.products.map((y) => (y.sku === d.sku ? x : y)) : [...company.products, x] }), `${x.name} is saved.`);
  },
  contact: (f, d) => undoable(() => db.saveSettings(d), 'Contact details saved. Customers see them now.'),
  reminders: (f, d) => undoable(() => db.saveSettings({ serviceEvery: Number(d.serviceEvery), replaceAge: Number(d.replaceAge), warrantyNotice: Number(d.warrantyNotice) }), 'Reminders saved.'),
  customer: (f, d) => { const c = db.addCustomer(d); go(`#/office/customer/${c.id}`); toast(`${c.name} is added.`); },
};
document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const data = new FormData(f);
  const one = Object.fromEntries([...data].filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, v.trim()]));
  dirty = false;
  attempt(() => forms[f.dataset.form](f, one, (k) => data.getAll(k)));
});

if (!isDefaultCompany) root.dataset.company = company.id;
render(false);
