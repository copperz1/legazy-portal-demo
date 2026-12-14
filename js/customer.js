// What the homeowner sees.
import { html, icon, fmt, fmtShort, when, plural, money, today, addDays, daysUntil, tel } from './ui.js';
import { homePicture, photo, productArt, TYPES, ZONES } from './art.js';
import { company } from '../companies/index.js';
import * as db from './store.js';
import { session } from './session.js';
import { plate, gallery, visitList, care, careLines, timeText, address, isNew, callLink, unitPhotos, field, options, unitChecks, kindTag } from './parts.js';

export const nav = [['home', 'Home', 'home'], ['history', 'History', 'clock'], ['request', 'Request service', 'wrench'], ['shop', 'Filters and parts', 'cart'], ['contact', 'Contact', 'phone']];

const lowerFirst = (s) => (/^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
const me = () => db.customer(session.customerId) || db.state.customers[0];
const homes = () => db.propertiesOf(me().id);
const home = () => homes().find((p) => p.id === session.propertyId) || homes()[0];
const notSent = html`<p class="hint">This is a demo. What you send stays in this browser and does not reach ${company.shortName}.</p>`;

function headline(units) {
  const jobs = db.state.jobs.filter((j) => j.status === 'scheduled' && j.propertyId === home().id).sort((a, b) => a.date.localeCompare(b.date));
  if (jobs[0]) return `${db.tech(jobs[0].techId).name} is booked for ${daysUntil(jobs[0].date) < 2 ? when(jobs[0].date) : fmtShort(jobs[0].date)} ${timeText(jobs[0].time)}: ${jobs[0].kind.toLowerCase()}.`;
  const late = units.filter((u) => u.nextService && daysUntil(u.nextService) < 0);
  if (late.length) return late.length === 1 ? `Your ${lowerFirst(late[0].name)} is overdue for maintenance.` : `${late.length} units are overdue for maintenance.`;
  const next = units.map((u) => u.nextService).filter(Boolean).sort()[0];
  return next ? `Nothing needs attention. Next maintenance is due ${when(next)}.` : 'No units recorded yet. Your technician adds them on the first visit.';
}

const homeView = () => {
  const p = home();
  const units = db.unitsAt(p.id);
  const visits = db.visitsAt([p.id]);
  const open = db.state.requests.filter((r) => r.customerId === me().id && (r.status === 'new' || r.status === 'scheduled' || (r.status === 'closed' && daysUntil(r.closedOn) > -14)));
  return html`<section class="hero"><div class="wrap hero-grid"><div class="hero-text">
      <h1>Hello, ${p.kind === 'business' ? me().name : me().name.split(' ')[0]}</h1>
      ${homes().length > 1 ? html`<div class="addresses"><p>Your ${homes().length} addresses</p><div role="group" aria-label="Choose an address">${homes().map((h) => html`<button data-act="property" data-id="${h.id}" aria-pressed="${h.id === p.id ? 'true' : 'false'}">${h.address}</button>`)}</div></div>` : ''}
      <p class="where">${icon('pin')}${address(p)} ${kindTag(p)}</p>
      <p class="lead">${headline(units)}</p>
      <div class="row"><a class="btn accent" href="#/customer/request">Request service</a>${callLink('btn ghost')}</div></div>
    <div class="picture">${homePicture(p, units, (u) => `#/customer/unit/${u.id}`)}</div></div></section>
  <section class="wrap"><h2>${units.length ? `${plural(units.length, 'unit')} at this address` : 'Your units'}</h2>
    ${units.length ? html`<div class="units">${units.map((u, i) => html`<a class="unit" href="#/customer/unit/${u.id}">${photo(unitPhotos(u)[0], u)}
      <div><h3><span class="num">${i + 1}</span>${u.name}${isNew(u) && html`<span class="tag">New</span>`}</h3><p class="meta">${u.make} ${TYPES[u.type].toLowerCase()}, ${ZONES[u.zone].toLowerCase()}</p>${care(u)}</div></a>`)}</div>`
    : html`<p class="empty">Your equipment will show up here once a technician has recorded it.</p>`}</section>
  ${open.length > 0 && html`<section class="wrap"><h2>Your requests</h2><ul class="lines">${open.map(requestLine)}</ul></section>`}
  <section class="wrap"><div class="head"><h2>Recent work</h2>${visits.length > 2 && html`<a href="#/customer/history">See all ${visits.length} visits</a>`}</div>
    ${visitList(visits.slice(0, 2), { empty: 'No visits recorded yet.' })}</section>
  ${contactBand()}`;
};

function requestLine(r) {
  const j = r.jobId && db.job(r.jobId);
  return html`<li><div><strong>${r.kind}</strong><p class="meta">${address(db.property(r.propertyId))}</p></div>
    ${r.status === 'closed' ? html`<p class="state">Closed by the office${r.reply ? `: ${r.reply}` : ''}</p></li>` : html`<p class="${r.status === 'new' ? 'state wait' : 'state good'}">${j ? `Booked: ${fmtShort(j.date)} ${timeText(j.time)} with ${db.tech(j.techId).name}` : `Sent ${when(r.createdOn)}, waiting for a time`}</p></li>`}`;
}

const contactBand = () => html`<section class="band"><div class="wrap band-grid"><div><h2>No cooling? Call now.</h2><p>${company.facts.join(' · ')}</p></div>
  <a class="big-phone" href="${tel(company.phone)}">${company.phone}</a></div></section>`;

const unitView = (id) => {
  const u = db.unit(id);
  const p = u && db.property(u.propertyId);
  if (!p || u.removed) return null;
  session.customerId = p.customerId;
  session.propertyId = p.id;
  const due = db.filterDue(u);
  const match = u.filter && company.products.find((x) => x.size === u.filter);
  return html`<div class="wrap page"><a class="back" href="#/customer/home">${icon('back')}${p.address}</a>
    <h1>${u.name}</h1>
    <div class="two"><div>${gallery(u)}${plate(u)}</div>
    <div class="stack"><section class="panel"><h2>Care</h2>${care(u)}
        <div class="row"><a class="btn accent" href="#/customer/request/${u.id}">Request service</a>
        ${due && html`<button class="btn quiet" data-act="filter-changed" data-id="${u.id}">I changed the filter</button>`}
        ${match && html`<button class="btn quiet" data-act="cart" data-sku="${match.sku}" data-n="1" data-go="shop">Order ${u.filter} filter</button>`}</div></section>
      <section><h2>Work history</h2>${visitList(db.visitsFor(u.id), { empty: 'No work recorded on this unit yet.' })}</section></div></div></div>`;
};

const historyView = () => {
  const ids = homes().map((p) => p.id);
  return html`<div class="wrap page"><h1>Service history</h1>${homes().map((p) => html`<section><h2>${address(p)} ${kindTag(p)}</h2>${visitList(db.visitsAt([p.id]), { empty: 'No visits recorded yet.' })}</section>`)}${!ids.length && 'No address on file.'}</div>`;
};

export const REASONS = ['Maintenance', 'Not cooling', 'Repair', 'Quote for a new unit', 'Something else'];
const requestView = (unitId) => {
  const u = db.unit(unitId);
  if (u) { session.customerId = db.property(u.propertyId).customerId; session.propertyId = u.propertyId; }
  const p = home();
  return html`<div class="wrap page narrow"><h1>Request service</h1><p class="lead">For ${address(p)}. In a hurry? ${callLink('inline')}</p>
    <form data-form="request" class="form"><input type="hidden" name="propertyId" value="${p.id}">
      <fieldset><legend>What do you need?</legend><div class="pills">${REASONS.map((r, i) => html`<label><input type="radio" name="kind" value="${r}"${i === 0 ? html` checked` : ''}><span>${r}</span></label>`)}</div></fieldset>
      ${db.unitsAt(p.id).length > 0 && html`<fieldset><legend>Which units?</legend>${unitChecks(db.unitsAt(p.id), u ? [u.id] : [])}</fieldset>`}
      <div class="cols">${field('Preferred day', html`<input type="date" name="date" min="${today()}" value="${addDays(today(), 2)}" required>`)}
      ${field('Time of day', html`<select name="time">${options([['Morning', 'Morning'], ['Afternoon', 'Afternoon'], ['Any time', 'Any time']], 'Morning')}</select>`)}</div>
      ${field('Anything we should know?', html`<textarea name="message" rows="4" placeholder="What you are seeing or hearing, gate codes, pets"></textarea>`)}
      <button class="btn accent">Send request</button>${notSent}</form></div>`;
};

const shopView = () => {
  const sizes = new Map();
  db.unitsOf(me().id).forEach((u) => u.filter && sizes.set(u.filter, [...(sizes.get(u.filter) || []), u.name]));
  const fits = company.products.filter((x) => sizes.has(x.size));
  const rest = company.products.filter((x) => !fits.includes(x));
  const item = (x) => html`<li class="product">${productArt(x.art)}<div><h3>${x.name}</h3><p class="meta">${x.size && sizes.has(x.size) ? `Fits: ${sizes.get(x.size).join(', ')}` : x.note}</p></div>
    <p class="price">${money(x.price)}</p><button class="btn quiet" data-act="cart" data-sku="${x.sku}" data-n="1" aria-label="Add ${x.name}">${icon('plus')}Add</button></li>`;
  const lines = Object.entries(session.cart).map(([sku, qty]) => ({ x: company.products.find((q) => q.sku === sku), qty })).filter((l) => l.x && l.qty > 0);
  const past = db.state.orders.filter((o) => o.customerId === me().id).reverse();
  return html`<div class="wrap page"><h1>Filters and parts</h1><div class="two shop"><div>
      ${fits.length > 0 && html`<section><h2>Fits your units</h2><ul class="products">${fits.map(item)}</ul></section>`}
      <section><h2>Other products</h2><ul class="products">${rest.map(item)}</ul></section>
      ${company.website && html`<p class="hint">Looking for a whole new system? See the <a href="${company.website}" target="_blank" rel="noopener">${company.shortName} online store</a>.</p>`}</div>
    <aside class="panel"><h2>Your order</h2>${lines.length ? html`<ul class="lines tight">${lines.map(({ x, qty }) => html`<li><div>${x.name}<p class="meta">${money(x.price * qty)}</p></div>
        <div class="stepper"><button data-act="cart" data-sku="${x.sku}" data-n="-1" aria-label="One fewer">−</button><span>${qty}</span><button data-act="cart" data-sku="${x.sku}" data-n="1" aria-label="One more">+</button></div></li>`)}</ul>
        <p class="total"><span>Total</span><strong>${money(lines.reduce((n, l) => n + l.x.price * l.qty, 0))}</strong></p>
        <button class="btn accent" data-act="order">Send order request</button><p class="hint">Sample prices. Nothing is charged: the office confirms the order and brings it or ships it.</p>` : html`<p class="empty">Nothing added yet.</p>`}
      ${past.length > 0 && html`<h3>Earlier orders</h3><ul class="lines tight">${past.map((o) => html`<li><div>${orderText(o)}<p class="meta">${fmt(o.createdOn)}</p></div><p class="state ${{ new: 'wait', confirmed: 'good' }[o.status] || ''}">${{ new: 'Sent', confirmed: 'Confirmed' }[o.status] || 'Declined'}</p></li>`)}</ul>`}</aside></div></div>`;
};
export const orderText = (o) => o.items.map((i) => `${i.qty} × ${db.product(i.sku)?.name || i.sku}`).join(', ');

const contactView = () => html`<div class="wrap page"><h1>Contact ${company.shortName}</h1><div class="two"><div class="stack">
    <a class="big-phone dark" href="${tel(company.phone)}">${company.phone}</a>
    <ul class="contact"><li>${icon('mail')}<a href="mailto:${company.email}">${company.email}</a></li><li>${icon('pin')}${company.address}</li></ul>
    <ul class="ticks">${company.facts.map((f) => html`<li>${icon('check')}${f}</li>`)}</ul>
    <div class="row"><a class="btn accent" href="#/customer/request">Request service</a></div></div>
    ${company.photo ? html`<img class="photo wide" src="${company.photo.src}" alt="${company.photo.alt}">` : ''}</div></div>`;

export const views = { home: homeView, unit: unitView, history: historyView, request: requestView, shop: shopView, contact: contactView };
