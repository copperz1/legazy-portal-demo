// All portal data goes through this file. In the demo it lives in this browser only.
// For the real service, replace load/save and commit() with calls to a hosted database;
// the screens only use `state`, the lookups and the actions below.
import { company } from '../companies/index.js';
import { today, addDays, uid, daysUntil, yearsSince } from './ui.js';
import { seed } from './seed.js';

const KEY = `hvac-portal-demo:v2:${company.id}`;
const fromFile = structuredClone(company); // the company file, before the office's own settings
export let state;
let lastSaved = null;
const listeners = new Set();
export const onChange = (fn) => listeners.add(fn);
const announce = (source) => listeners.forEach((fn) => fn(source));

// The office can change phone, technicians, products and so on. Those changes sit on top of the company file.
const applySettings = () => Object.assign(company, structuredClone(fromFile), state.settings);

function write() {
  const text = JSON.stringify(state);
  try {
    localStorage.setItem(KEY, text);
  } catch (e) {
    // Storage turned off: carry on in memory. Storage full: undo and say so.
    if (e?.name !== 'SecurityError' && lastSaved !== null) {
      state = JSON.parse(lastSaved);
      applySettings();
      throw new Error('This demo has run out of room for photos. Use "Start over" in the top bar to clear it.');
    }
  }
  lastSaved = text;
  applySettings();
}
function read() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
function load() {
  const text = read();
  if (text) {
    try {
      state = JSON.parse(text);
      lastSaved = text;
      applySettings();
      // Keep the sample schedule current when the link is opened again on a later day.
      const late = -daysUntil(state.openedOn);
      if (late > 0) {
        state.jobs.forEach((j) => { if (j.sample && j.status === 'scheduled') j.date = addDays(j.date, late); });
        state.openedOn = today();
        write();
      }
      return;
    } catch { /* unreadable: start again from the samples */ }
  }
  state = seed();
  write();
}
load();

// Another tab, or the other half of the side-by-side view, saved something.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY || !e.newValue) return;
  state = JSON.parse(e.newValue);
  lastSaved = e.newValue;
  applySettings();
  announce('elsewhere');
});

export function commit(change) {
  const result = change(state);
  write();
  announce('here');
  return result;
}
// Undo: keep a copy before a change, put it back if asked.
export const snapshot = () => lastSaved;
export function putBack(copy) {
  state = JSON.parse(copy);
  write();
  announce('here');
}
export function startOver() {
  state = seed();
  write();
  announce('here');
}

/* ---------- lookups ---------- */
const by = (list) => (id) => state[list].find((x) => x.id === id);
export const customer = by('customers');
export const property = by('properties');
export const unit = by('units');
export const job = by('jobs');
export const request = by('requests');
// Technicians who left stay in the list, so old visits keep their name.
export const product = (sku) => company.products.find((x) => x.sku === sku) || (state.settings.oldProducts || []).find((x) => x.sku === sku);
export const technicians = () => company.technicians.filter((t) => !t.left);
export const tech = (id) => company.technicians.find((t) => t.id === id) || { id, name: 'Former technician' };
export const propertiesOf = (customerId) => state.properties.filter((p) => p.customerId === customerId);
export const unitsAt = (propertyId) => state.units.filter((u) => u.propertyId === propertyId && !u.removed);
export const removedAt = (propertyId) => state.units.filter((u) => u.propertyId === propertyId && u.removed);
export const booked = () => state.jobs.filter((j) => j.status === 'scheduled').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
export const unitsOf = (customerId) => propertiesOf(customerId).flatMap((p) => unitsAt(p.id));
const newest = (a, b) => b.date.localeCompare(a.date) || (b.at || 0) - (a.at || 0);
export const visitsFor = (unitId) => state.visits.filter((v) => v.unitIds.includes(unitId)).sort(newest);
export const visitsAt = (propertyIds) => state.visits.filter((v) => propertyIds.includes(v.propertyId)).sort(newest);
export const jobsFor = (techId) => state.jobs.filter((j) => j.techId === techId && j.status === 'scheduled').sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
export const filterDue = (u) => (u.filter && u.filterChanged ? addDays(u.filterChanged, u.filterEvery || 90) : null);
export const nextJobFor = (u) => state.jobs.filter((j) => j.status === 'scheduled' && j.unitIds.includes(u.id)).sort((a, b) => a.date.localeCompare(b.date))[0];

// Reasons for the office to call a customer. Each has a key, so it can be postponed or turned down.
// A maintenance key includes the due date: saying no this time does not silence the next one.
export function callReasons() {
  const all = [];
  for (const u of state.units) {
    if (u.removed) continue;
    const age = u.installed ? yearsSince(u.installed) : 0;
    const warranty = u.warrantyUntil ? daysUntil(u.warrantyUntil) : null;
    if (u.nextService && daysUntil(u.nextService) < 0 && !nextJobFor(u)) all.push({ u, kind: 'Maintenance overdue', book: 'Maintenance', why: `was due ${-daysUntil(u.nextService)} days ago`, key: `${u.id}/service/${u.nextService}` });
    if (warranty !== null && warranty >= 0 && warranty <= company.warrantyNotice) all.push({ u, kind: 'Warranty ending', book: 'Inspection', why: `ends in ${warranty} days`, key: `${u.id}/warranty/${u.warrantyUntil}` });
    if (age >= company.replaceAge) all.push({ u, kind: 'Time for a replacement quote', book: 'Quote for a new unit', why: `${age} years old`, key: `${u.id}/replace` });
  }
  const open = [];
  const handled = [];
  for (const r of all) {
    const c = state.calls[r.key];
    const j = c?.jobId && state.jobs.find((x) => x.id === c.jobId);
    const waiting = !c || (c.status === 'later' && daysUntil(c.until) <= 0) || (c.status === 'booked' && !j);
    (waiting ? open : handled).push({ ...r, call: c, job: j });
  }
  // Overdue first, then warranties, then quotes.
  const rank = (r) => ['service', 'warranty', 'replace'].indexOf(r.key.split('/')[1]);
  return { open: open.sort((a, b) => rank(a) - rank(b)), handled };
}

/* ---------- actions ---------- */
export const addUnit = (data) => commit((s) => {
  const u = { id: uid('u'), addedOn: today(), at: Date.now(), ...data };
  s.units.push(u);
  s.tour.unit = u.id;
  return u;
});
export const addVisit = (data, jobId) => commit((s) => {
  const v = { id: uid('v'), at: Date.now(), ...data };
  delete v.nextService;
  s.visits.push(v);
  s.tour.visit = true;
  for (const u of s.units) {
    if (!v.unitIds.includes(u.id)) continue;
    if (data.nextService) u.nextService = data.nextService;
    if (v.tasks.includes('Replaced filter') && u.filter) u.filterChanged = v.date;
  }
  const j = s.jobs.find((x) => x.id === jobId);
  if (j) {
    j.status = 'done';
    const r = s.requests.find((x) => x.id === j.requestId);
    if (r) r.status = 'done';
  }
  return v;
});
export const addRequest = (data) => commit((s) => {
  s.requests.push({ id: uid('r'), status: 'new', createdOn: today(), ...data });
  s.tour.request = true;
});
export const schedule = (data, requestId, callKey) => commit((s) => {
  const j = { id: uid('j'), status: 'scheduled', requestId, ...data };
  s.jobs.push(j);
  const r = s.requests.find((x) => x.id === requestId);
  if (r) Object.assign(r, { status: 'scheduled', jobId: j.id });
  if (r) s.tour.schedule = true;
  if (callKey) s.calls[callKey] = { status: 'booked', jobId: j.id };
  return j;
});
export const addOrder = (customerId, items) => commit((s) => { s.orders.push({ id: uid('o'), customerId, items, status: 'new', createdOn: today() }); });
export const filterChanged = (id) => commit((s) => { s.units.find((u) => u.id === id).filterChanged = today(); });
export const addCustomer = ({ name, email, phone, address, city, access, kind, label }) => commit((s) => {
  const c = { id: uid('c'), name, email, phone, since: today() };
  s.customers.push(c);
  s.properties.push({ id: uid('p'), customerId: c.id, kind, label, address, city, access });
  return c;
});
export const markTour = (step) => { if (!state.tour[step]) commit((s) => { s.tour[step] = true; }); };

/* ---------- office corrections ---------- */
const change = (list) => (id, data) => commit((s) => {
  const x = s[list].find((y) => y.id === id);
  Object.assign(x, data);
  if (list === 'units' || list === 'visits') x.edited = today();
  if (list === 'units' || list === 'visits' || list === 'jobs') s.tour.fix = true;
  return x;
});
export const updateUnit = change('units');
export const updateVisit = change('visits');
export const updateJob = change('jobs');
export const updateCustomer = change('customers');
export const updateProperty = change('properties');
export const updateOrder = change('orders');

// A removed unit disappears for customers and technicians, but past visits still name it and it can come back.
export const removeUnit = (id) => commit((s) => {
  s.units.find((u) => u.id === id).removed = today();
  s.jobs.forEach((j) => { if (j.status === 'scheduled') j.unitIds = j.unitIds.filter((x) => x !== id); });
});
export const restoreUnit = (id) => commit((s) => { delete s.units.find((u) => u.id === id).removed; });
export const removeVisit = (id) => commit((s) => { s.visits = s.visits.filter((v) => v.id !== id); });
// Cancelling a visit the customer asked for puts their request back in the waiting list.
export const cancelJob = (id) => commit((s) => {
  const r = s.requests.find((x) => x.jobId === id);
  if (r) { r.status = 'new'; delete r.jobId; }
  s.jobs = s.jobs.filter((j) => j.id !== id);
});
export const closeRequest = (id, reply) => commit((s) => { Object.assign(s.requests.find((r) => r.id === id), { status: 'closed', reply, closedOn: today() }); });
export const setCall = (key, data) => commit((s) => { if (data) s.calls[key] = data; else delete s.calls[key]; });

const dropProperties = (s, ids) => {
  s.properties = s.properties.filter((p) => !ids.includes(p.id));
  for (const list of ['units', 'visits', 'jobs', 'requests']) s[list] = s[list].filter((x) => !ids.includes(x.propertyId));
};
export const addProperty = (data) => commit((s) => { s.properties.push({ id: uid('p'), ...data }); });
export const removeProperty = (id) => commit((s) => dropProperties(s, [id]));
export const removeCustomer = (id) => commit((s) => {
  dropProperties(s, s.properties.filter((p) => p.customerId === id).map((p) => p.id));
  s.orders = s.orders.filter((o) => o.customerId !== id);
  s.customers = s.customers.filter((c) => c.id !== id);
});
export const saveSettings = (data) => commit((s) => { Object.assign(s.settings, data); });
