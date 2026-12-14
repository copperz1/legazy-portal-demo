// What the office sees. The office can change or remove anything a technician or customer entered.
import { html, icon, fmt, fmtShort, when, today, addDays, daysUntil, plural, tel, money } from './ui.js';
import { photo, TYPES, KINDS, ZONES } from './art.js';
import { company } from '../companies/index.js';
import * as db from './store.js';
import { session } from './session.js';
import { visitList, clock, address, timeText, field, options, isNew, kindTag, techOptions, unitPhotos, care } from './parts.js';
import { unitForm, visitForm, jobForm } from './forms.js';
import { orderText } from './customer.js';

export const nav = [['home', 'Dashboard', 'board'], ['schedule', 'Schedule', 'clock'], ['customers', 'Customers', 'users'], ['settings', 'Settings', 'wrench']];

const back = (href, text) => html`<a class="back" href="${href}">${icon('back')}${text}</a>`;
const timeOf = (j) => (/^\d/.test(j.time) ? clock(j.time) : j.time);
const dayOf = (d) => (daysUntil(d) === 0 ? 'Today' : daysUntil(d) === 1 ? 'Tomorrow' : fmtShort(d));
const customerLink = (c) => html`<a href="#/office/customer/${c.id}">${c.name}</a>`;

/* ---------- dashboard ---------- */
const requestCard = (r) => {
  const c = db.customer(r.customerId);
  const p = db.property(r.propertyId);
  return html`<section class="panel request"><p class="meta">Service request, ${when(r.createdOn)}</p><h2>${r.kind}</h2>
    <p>${customerLink(c)}, ${address(p)} ${kindTag(p)} <a href="${tel(c.phone)}">${c.phone}</a></p>
    ${r.unitIds.length > 0 && html`<p class="meta">${r.unitIds.map(db.unit).filter(Boolean).map((u) => `${u.name} (${u.make} ${u.model})`).join(', ')}</p>`}
    ${r.message && html`<blockquote>${r.message}</blockquote>`}<p class="meta">Asked for ${fmtShort(r.date)} ${timeText(r.time)}</p>
    <form data-form="schedule" class="schedule"><input type="hidden" name="requestId" value="${r.id}">
      ${field('Technician', html`<select name="techId">${techOptions(db.technicians()[0]?.id)}</select>`)}
      ${field('Day', html`<input type="date" name="date" min="${today()}" value="${daysUntil(r.date) < 0 ? today() : r.date}" required>`)}
      ${field('Time', html`<input type="time" name="time" value="${r.time === 'Afternoon' ? '13:00' : '09:00'}" required>`)}
      <button class="btn accent">Book visit</button></form>
    <details class="drop"><summary>Close without booking</summary><form data-form="close-request"><input type="hidden" name="id" value="${r.id}">
      ${field('Message to the customer', html`<input name="reply" placeholder="Sorted out by phone">`, 'Optional. The customer sees this.')}<button class="btn">Close request</button></form></details></section>`;
};
const orderCard = (o) => html`<section class="panel request"><p class="meta">Parts order, ${when(o.createdOn)}, ${customerLink(db.customer(o.customerId))}</p>
  <ul class="lines tight">${o.items.map((i) => {
    const x = db.product(i.sku);
    return html`<li><div><strong>${x?.name || i.sku}</strong>${x && html`<p class="meta">${money(x.price * i.qty)}</p>`}</div><div class="stepper"><button data-act="order-qty" data-id="${o.id}" data-sku="${i.sku}" data-n="-1" aria-label="One fewer"${i.qty < 2 && o.items.length < 2 ? html` disabled` : ''}>−</button><span>${i.qty}</span><button data-act="order-qty" data-id="${o.id}" data-sku="${i.sku}" data-n="1" aria-label="One more">+</button></div></li>`;
  })}</ul><div class="row"><button class="btn accent" data-act="order-status" data-id="${o.id}" data-to="confirmed">Confirm order</button><button class="btn quiet" data-act="order-status" data-id="${o.id}" data-to="declined">Decline</button></div></section>`;

const jobLine = (j) => {
  const p = db.property(j.propertyId);
  const c = db.customer(p.customerId);
  return html`<li class="booking"><div><strong>${dayOf(j.date)}, ${timeOf(j)}</strong><p>${j.kind}, ${customerLink(c)}</p><p class="meta">${db.tech(j.techId).name} · ${address(p)} ${kindTag(p)}</p></div>
    <div class="tools"><a class="btn small" href="#/office/job/${j.id}">Change</a><button class="btn small" data-act="cancel-job" data-id="${j.id}">Cancel visit</button></div></li>`;
};

const callLine = ({ u, kind, why, key, book, call }) => {
  const p = db.property(u.propertyId);
  const c = db.customer(p.customerId);
  const pick = (text, days) => html`<button class="btn small" type="button" data-act="call-later" data-key="${key}" data-until="${addDays(today(), days)}">${text}</button>`;
  return html`<li class="call"><div><strong>${kind}</strong><p>${u.make} ${TYPES[u.type].toLowerCase()}, ${why}</p>
      <p class="meta">${customerLink(c)} · <a href="${tel(c.phone)}">${c.phone}</a> · ${address(p)} ${kindTag(p)}</p>
      ${call?.status === 'later' && html`<p class="meta">You set a reminder for ${call.until === today() ? 'today' : fmtShort(call.until)}${call.note ? `: ${call.note}` : ''}</p>`}</div>
    <div class="tools"><a class="btn small" href="#/office/book/${p.id}/${u.id}/${encodeURIComponent(book)}/${encodeURIComponent(key)}">Book visit</a>
      <details class="drop" name="${key}"><summary class="btn small">Call later</summary><div><div class="tools">${pick('In a week', 7)}${pick('In a month', 30)}${pick('In 3 months', 91)}</div>
        <form data-form="call-later"><input type="hidden" name="key" value="${key}">${field('Or pick a day', html`<input type="date" name="until" min="${addDays(today(), 1)}" required>`)}${field('Note', html`<input name="note" placeholder="Back from vacation then">`)}<button class="btn">Save</button></form></div></details>
      <details class="drop" name="${key}"><summary class="btn small">Not wanted</summary><form data-form="call-no"><input type="hidden" name="key" value="${key}">${field('Reason', html`<input name="note" placeholder="Optional">`)}<button class="btn">Mark as not wanted</button></form></details></div></li>`;
};
const handledLine = ({ u, kind, key, call, job }) => html`<li><div><strong>${kind}</strong><p>${u.name}, ${customerLink(db.customer(db.property(u.propertyId).customerId))}</p>
  <p class="meta">${call.status === 'later' ? `Call ${fmtShort(call.until)}` : call.status === 'booked' ? `Booked for ${fmtShort(job.date)}` : 'Service not wanted'}${call.note ? `: ${call.note}` : ''}</p></div>
  <div class="tools"><button class="btn small" data-act="call-reset" data-key="${key}">Put back on the list</button></div></li>`;

const homeView = () => {
  const requests = db.state.requests.filter((r) => r.status === 'new').reverse();
  const orders = db.state.orders.filter((o) => o.status === 'new');
  const n = requests.length + orders.length;
  const jobs = db.booked();
  const { open, handled } = db.callReasons();
  const recent = db.visitsAt(db.state.properties.map((p) => p.id)).slice(0, 3);
  return html`<div class="wrap page"><h1>${n ? `${plural(n, 'thing')} waiting for an answer` : 'Nothing is waiting for an answer'}</h1>
    <div class="two office"><div class="stack">${requests.map(requestCard)}${orders.map(orderCard)}
      <section class="latest"><h2>Latest work</h2>${visitList(recent, { staff: true, edit: true, empty: 'No visits yet.' })}</section></div>
    <div class="stack"><section><div class="head"><h2>Booked visits</h2><a class="btn small" href="#/office/book">${icon('plus')}Book a visit</a></div>
        ${jobs.length ? html`<ul class="lines">${jobs.slice(0, 5).map(jobLine)}</ul>` : html`<p class="empty">No visits booked.</p>`}${jobs.length > 5 && html`<a href="#/office/schedule">See all ${jobs.length}</a>`}</section>
      <section><h2>Good reasons to call</h2>${open.length ? html`<ul class="lines">${open.map(callLine)}</ul>` : html`<p class="empty">Nobody to call right now.</p>`}
        ${handled.length > 0 && html`<details class="handled"><summary>Postponed, booked or not wanted (${handled.length})</summary><ul class="lines">${handled.map(handledLine)}</ul></details>`}</section></div></div></div>`;
};

/* ---------- schedule ---------- */
const scheduleView = () => {
  const who = db.technicians().some((t) => t.id === session.filterTech) ? session.filterTech : '';
  const jobs = db.booked().filter((j) => !who || j.techId === who);
  const days = [...new Set(jobs.map((j) => j.date))];
  return html`<div class="wrap page"><div class="head"><h1>Schedule</h1><a class="btn accent" href="#/office/book">${icon('plus')}Book a visit</a></div>
    <label class="who">Show <select data-change="filter-tech">${options([['', 'All technicians'], ...db.technicians().map((t) => [t.id, t.name])], who)}</select></label>
    ${days.length ? days.map((d) => html`<section class="day-group"><h2>${dayOf(d)}${daysUntil(d) > 1 || daysUntil(d) < 0 ? '' : html`<small>${fmtShort(d)}</small>`}</h2><ul class="lines">${jobs.filter((j) => j.date === d).map(jobLine)}</ul></section>`) : html`<p class="empty">No visits booked${who ? ` for ${db.tech(who).name}` : ''}.</p>`}</div>`;
};
const jobView = (id) => {
  const j = db.job(id);
  if (!j || j.status !== 'scheduled') return null;
  const c = db.customer(db.property(j.propertyId).customerId);
  return html`<div class="wrap page narrow">${back('#/office/schedule', 'Schedule')}<h1>Change this visit</h1><p class="lead">${c.name} and ${db.tech(j.techId).name} see the new details as soon as you save.</p>
    ${jobForm({ job: j, back: '#/office/schedule' })}<section class="danger"><button class="btn quiet" data-act="cancel-job" data-id="${j.id}" data-go="#/office/schedule">Cancel this visit</button></section></div>`;
};
const bookView = (propertyId, unitId, kind, callKey) => {
  const p = db.property(propertyId) || db.state.properties[0];
  if (!p) return null;
  const from = callKey ? '#/office/home' : propertyId ? `#/office/customer/${p.customerId}` : '#/office/schedule';
  return html`<div class="wrap page narrow">${back(from, 'Back')}<h1>Book a visit</h1>${jobForm({ propertyId: p.id, unitIds: unitId ? [unitId] : [], kind, callKey, back: from })}</div>`;
};

/* ---------- customers ---------- */
const customersView = () => html`<div class="wrap page"><div class="head"><h1>Customers</h1><a class="btn accent" href="#/office/new">${icon('plus')}Add customer</a></div>
  <input class="search" type="search" placeholder="Name, street or serial number" aria-label="Search customers" data-change="search">
  <div class="jobs" data-results>${db.state.customers.map((c) => {
    const ps = db.propertiesOf(c.id);
    const units = db.unitsOf(c.id);
    const last = db.visitsAt(ps.map((p) => p.id))[0];
    return html`<a class="job" data-text="${[c.name, ...ps.map(address), ...units.map((u) => `${u.serial} ${u.model} ${u.make}`)].join(' ').toLowerCase()}" href="#/office/customer/${c.id}"><div><h3>${c.name}</h3>${ps.map((p) => html`<p>${address(p)} ${kindTag(p)}</p>`)}</div><p class="meta right">${plural(units.length, 'unit')}<br>${last ? `Last visit ${when(last.date)}` : 'No visits yet'}</p>${icon('next')}</a>`;
  })}</div><p class="empty" data-none hidden>No match.</p></div>`;

const unitLine = (u) => html`<li class="unit-line"><a class="unit-pic" href="#/office/unit/${u.id}" tabindex="-1" aria-hidden="true">${photo(unitPhotos(u)[0], u)}</a>
  <div><h3><a href="#/office/unit/${u.id}">${u.name}</a>${isNew(u) && html`<span class="tag">New</span>`}</h3><p class="meta">${u.make} ${u.model}, serial ${u.serial}</p><p class="meta">${ZONES[u.zone]}, installed ${fmt(u.installed)}</p>${care(u)}</div>
  <div class="tools"><a class="btn small" href="#/office/unit/${u.id}">Edit</a><button class="btn small" data-act="remove-unit" data-id="${u.id}">Delete</button></div></li>`;
const propertyPanel = (p) => {
  const gone = db.removedAt(p.id);
  return html`<section class="address"><div class="head"><h2>${address(p)} ${kindTag(p)}</h2><a class="btn small" href="#/office/property/${p.id}">Edit address and type</a></div>
    ${p.access && html`<p class="staff">${icon('lock')}<span><b>Staff only.</b> ${p.access}</span></p>`}
    ${db.unitsAt(p.id).length ? html`<ul class="lines">${db.unitsAt(p.id).map(unitLine)}</ul>` : html`<p class="empty">No units recorded yet.</p>`}
    <div class="row"><a class="btn" href="#/office/book/${p.id}">Book a visit</a><a class="btn quiet" href="#/office/add/${p.id}">Add a unit</a>${db.unitsAt(p.id).length > 0 && html`<a class="btn quiet" href="#/office/log/${p.id}">Add a past visit</a>`}</div>
    ${gone.length > 0 && html`<details class="handled"><summary>Deleted units (${gone.length})</summary><ul class="lines">${gone.map((u) => html`<li><div><strong>${u.name}</strong><p class="meta">${u.make} ${u.model}, deleted ${when(u.removed)}</p></div><div class="tools"><button class="btn small" data-act="restore-unit" data-id="${u.id}">Bring back</button></div></li>`)}</ul></details>`}</section>`;
};
const customerView = (id) => {
  const c = db.customer(id);
  if (!c) return null;
  const ps = db.propertiesOf(id);
  const ids = ps.map((p) => p.id);
  const jobs = db.booked().filter((j) => ids.includes(j.propertyId));
  const orders = db.state.orders.filter((o) => o.customerId === id).reverse();
  return html`<div class="wrap page">${back('#/office/customers', 'Customers')}<div class="head"><h1>${c.name}</h1><div class="row"><a class="btn quiet" href="#/office/edit/${c.id}">Edit details</a><button class="btn cross" data-act="view-as" data-id="${c.id}">Open their portal</button></div></div>
    <p class="meta">${c.phone} · ${c.email || 'No email'} · Customer since ${fmt(c.since)}</p>
    <div class="two"><div class="stack">${ps.map(propertyPanel)}<p><a class="btn quiet" href="#/office/address/${c.id}">${icon('plus')}Add another address</a></p></div>
    <div class="stack"><section><h2>Booked visits</h2>${jobs.length ? html`<ul class="lines">${jobs.map(jobLine)}</ul>` : html`<p class="empty">No visits booked.</p>`}</section>
      ${orders.length > 0 && html`<section><h2>Orders</h2><ul class="lines">${orders.map((o) => html`<li><div>${orderText(o)}<p class="meta">${fmt(o.createdOn)}</p></div><div class="tools"><span class="state ${{ new: 'wait', confirmed: 'good' }[o.status] || ''}">${{ new: 'Waiting', confirmed: 'Confirmed' }[o.status] || 'Declined'}</span>${o.status !== 'new' && html`<button class="btn small" data-act="order-status" data-id="${o.id}" data-to="new">Reopen</button>`}</div></li>`)}</ul></section>`}
      <section><h2>Work history</h2>${visitList(db.visitsAt(ids), { staff: true, edit: true, empty: 'No visits yet.' })}</section></div></div></div>`;
};

const personFields = (c = {}) => html`${field('Name', html`<input name="name" value="${c.name || ''}" required autocomplete="off">`)}${field('Phone', html`<input name="phone" type="tel" value="${c.phone || ''}" required autocomplete="off">`)}${field('Email', html`<input name="email" type="email" value="${c.email || ''}" autocomplete="off">`)}`;
const addressFields = (p = {}) => html`<div class="cols">${field('Type of property', html`<select name="kind">${options(Object.entries(KINDS), p.kind || 'house')}</select>`, 'The customer and technician see this but cannot change it')}${field('Label', html`<input name="label" value="${p.label || ''}" placeholder="Rental, summer home">`, 'Optional')}
  ${field('Street address', html`<input name="address" value="${p.address || ''}" required autocomplete="off">`)}${field('City', html`<input name="city" value="${p.city || ''}" required autocomplete="off">`)}</div>
  ${field('Access notes', html`<textarea name="access" rows="3">${p.access || ''}</textarea>`, 'Only technicians and the office see this')}`;

const newView = () => html`<div class="wrap page narrow">${back('#/office/customers', 'Customers')}<h1>Add a customer</h1><form data-form="customer" class="form"><div class="cols">${personFields()}</div>${addressFields()}
  <div class="row"><button class="btn accent">Save customer</button></div><p class="hint">This is a demo, so please use made-up details. They stay in this browser.</p></form></div>`;
const editView = (id) => {
  const c = db.customer(id);
  return c && html`<div class="wrap page narrow">${back(`#/office/customer/${id}`, c.name)}<h1>Edit customer</h1><form data-form="edit-customer" class="form"><input type="hidden" name="id" value="${id}"><div class="cols">${personFields(c)}</div>
    <div class="row"><button class="btn accent">Save changes</button><a class="btn quiet" href="#/office/customer/${id}">Cancel</a></div></form>
    <section class="danger"><button class="btn quiet" data-act="remove-customer" data-id="${id}">Delete this customer</button></section></div>`;
};
const propertyView = (id) => {
  const p = db.property(id);
  return p && html`<div class="wrap page narrow">${back(`#/office/customer/${p.customerId}`, db.customer(p.customerId).name)}<h1>Edit address</h1><form data-form="property" class="form"><input type="hidden" name="id" value="${id}">${addressFields(p)}
    <div class="row"><button class="btn accent">Save changes</button><a class="btn quiet" href="#/office/customer/${p.customerId}">Cancel</a></div></form>
    ${db.propertiesOf(p.customerId).length > 1 && html`<section class="danger"><button class="btn quiet" data-act="remove-property" data-id="${id}">Delete this address</button></section>`}</div>`;
};
const addressView = (customerId) => {
  const c = db.customer(customerId);
  return c && html`<div class="wrap page narrow">${back(`#/office/customer/${c.id}`, c.name)}<h1>Add an address</h1><form data-form="property" class="form"><input type="hidden" name="customerId" value="${c.id}">${addressFields()}<div class="row"><button class="btn accent">Save address</button></div></form></div>`;
};

/* ---------- correcting what a technician entered ---------- */
const unitView = (id) => {
  const u = db.unit(id);
  if (!u || u.removed) return null;
  const p = db.property(u.propertyId);
  const home = `#/office/customer/${p.customerId}`;
  return html`<div class="wrap page narrow">${back(home, db.customer(p.customerId).name)}<h1>Edit ${u.name}</h1><p class="where">${icon('pin')}${address(p)} ${kindTag(p)}</p>
    ${u.edited && html`<p class="meta">Last corrected by the office ${when(u.edited)}</p>`}${unitForm(p, { unit: u, back: home, office: true })}
    <section class="danger"><button class="btn quiet" data-act="remove-unit" data-id="${u.id}" data-go="${home}">Delete this unit</button></section>
    <section><h2>Work history</h2>${visitList(db.visitsFor(u.id), { staff: true, edit: true, empty: 'No work recorded on this unit yet.' })}</section></div>`;
};
const addView = (id) => {
  const p = db.property(id);
  return p && html`<div class="wrap page narrow">${back(`#/office/customer/${p.customerId}`, db.customer(p.customerId).name)}<h1>Add a unit</h1><p class="where">${icon('pin')}${address(p)} ${kindTag(p)}</p>
    <p class="demo-help">Just looking? <button class="btn quiet" type="button" data-act="sample-unit">Fill in a sample unit</button></p>${unitForm(p, { back: `#/office/customer/${p.customerId}` })}</div>`;
};
const visitView = (id) => {
  const v = db.state.visits.find((x) => x.id === id);
  if (!v) return null;
  const p = db.property(v.propertyId);
  const home = `#/office/customer/${p.customerId}`;
  return html`<div class="wrap page narrow">${back(home, db.customer(p.customerId).name)}<h1>Edit visit</h1><p class="where">${icon('pin')}${address(p)} ${kindTag(p)}</p>${visitForm(p, { visit: v, back: home, office: true })}
    <section class="danger"><button class="btn quiet" data-act="remove-visit" data-id="${v.id}" data-go="${home}">Delete this visit</button></section></div>`;
};
const logView = (id) => {
  const p = db.property(id);
  return p && html`<div class="wrap page narrow">${back(`#/office/customer/${p.customerId}`, db.customer(p.customerId).name)}<h1>Add a past visit</h1><p class="where">${icon('pin')}${address(p)} ${kindTag(p)}</p>${visitForm(p, { back: `#/office/customer/${p.customerId}`, office: true })}</div>`;
};

/* ---------- settings ---------- */
const productForm = (x = {}) => html`<form data-form="product" class="form"><input type="hidden" name="sku" value="${x.sku || ''}"><div class="cols">${field('Name', html`<input name="name" value="${x.name || ''}" required>`)}${field('Price in dollars', html`<input name="price" type="number" min="0" step="0.01" value="${x.price ?? ''}" required>`)}
  ${field('Filter size', html`<input name="size" value="${x.size || ''}" placeholder="20x25x1">`, 'Suggests it to customers whose unit takes this size')}${field('Description', html`<input name="note" value="${x.note || ''}">`)}</div>
  <div class="row"><button class="btn accent">${x.sku ? 'Save product' : 'Add product'}</button>${x.sku && html`<button type="button" class="btn quiet" data-act="remove-product" data-sku="${x.sku}">Delete</button>`}</div></form>`;
const settingsView = () => html`<div class="wrap page"><h1>Settings</h1><div class="two"><div class="stack">
    <section><h2>Technicians</h2><ul class="lines">${db.technicians().map((t) => html`<li><form data-form="technician" class="inline-form"><input type="hidden" name="id" value="${t.id}"><input name="name" value="${t.name}" aria-label="Name" required><button class="btn small">Save</button><button type="button" class="btn small" data-act="remove-technician" data-id="${t.id}">Remove</button></form></li>`)}
      <li><form data-form="technician" class="inline-form"><input name="name" placeholder="New technician" aria-label="New technician" required><button class="btn small">Add</button></form></li></ul></section>
    <section><h2>Products and prices</h2><ul class="lines products-list">${company.products.map((x) => html`<li><details><summary><span>${x.name}</span><strong>${money(x.price)}</strong></summary>${productForm(x)}</details></li>`)}<li><details><summary><span>Add a product</span></summary>${productForm()}</details></li></ul></section></div>
  <div class="stack"><section><h2>Contact details</h2><p class="hint">Customers see these across their portal.</p><form data-form="contact" class="form">${field('Phone', html`<input name="phone" type="tel" value="${company.phone}" required>`)}${field('Email', html`<input name="email" type="email" value="${company.email}" required>`)}${field('Address', html`<input name="address" value="${company.address}" required>`)}<div class="row"><button class="btn accent">Save contact details</button></div></form></section>
    <section><h2>Reminders</h2><form data-form="reminders" class="form">${field('Months between maintenance visits', html`<input name="serviceEvery" type="number" min="1" max="36" value="${company.serviceEvery}" required>`, 'Suggested date when a visit is logged')}${field('Suggest a replacement quote after this many years', html`<input name="replaceAge" type="number" min="1" max="40" value="${company.replaceAge}" required>`)}${field('Days of notice before a warranty ends', html`<input name="warrantyNotice" type="number" min="1" max="730" value="${company.warrantyNotice}" required>`)}<div class="row"><button class="btn accent">Save reminders</button></div></form></section></div></div></div>`;

export const views = { home: homeView, schedule: scheduleView, job: jobView, book: bookView, customers: customersView, customer: customerView, new: newView, edit: editView, property: propertyView, address: addressView, unit: unitView, add: addView, visit: visitView, log: logView, settings: settingsView };
