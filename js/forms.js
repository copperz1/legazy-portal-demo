// The unit and visit forms. Technicians fill them in on site; the office uses the same ones to correct mistakes.
import { html, today } from './ui.js';
import { TYPES, zonesFor, ZONES } from './art.js';
import { company } from '../companies/index.js';
import * as db from './store.js';
import { draft } from './session.js';
import { field, options, photoField, unitChecks, nextDue, techOptions, address } from './parts.js';

export const TASKS = ['Replaced filter', 'Cleaned condenser coil', 'Cleaned evaporator coil', 'Cleared condensate drain', 'Checked refrigerant charge', 'Tested electrical connections', 'Inspected blower', 'Checked storm tie-downs', 'Replaced failed part', 'Installed unit'];
const WORK = ['Maintenance', 'Repair', 'Installation', 'Inspection'];
const same = (list) => list.map((x) => [x, x]);
const withCurrent = (list, current) => (current && !list.includes(current) ? [...list, current] : list);

export const addressOptions = (chosen) => options(db.state.properties.map((p) => [p.id, `${db.customer(p.customerId).name}, ${address(p)}`]), chosen);

const firstType = { condo: 'wshp', business: 'package' };
const firstZone = { condo: 'main', business: 'roof' };

export function unitForm(p, { unit, back, office } = {}) {
  if (unit && !draft.unit.id) { draft.unit = { ...unit }; draft.photos = [...(unit.photos || [])]; }
  const v = unit || { type: firstType[p.kind] || 'ac', zone: firstZone[p.kind] || 'outside', refrigerant: 'R-410A', filterEvery: 90, nextService: nextDue() };
  const zones = zonesFor(p.kind);
  if (!zones.some(([z]) => z === v.zone)) zones.push([v.zone, ZONES[v.zone]]);
  const text = (name, label, { hint, ...attrs } = {}) => field(label, html`<input name="${name}" value="${v[name] || ''}"${Object.entries(attrs).map(([k, x]) => html` ${k}="${x}"`)}>`, hint);
  return html`<form data-form="unit" class="form"><input type="hidden" name="id" value="${unit?.id || ''}"><input type="hidden" name="back" value="${back}">
    ${unit && office ? field('Address', html`<select name="propertyId">${addressOptions(p.id)}</select>`, 'Change this if the unit was added to the wrong customer') : html`<input type="hidden" name="propertyId" value="${p.id}">`}
    ${photoField(unit ? 'Remove a wrong photo or add a better one.' : 'The whole unit, then a close-up of the data plate.')}
    <div class="cols">${field('Type', html`<select name="type">${options(Object.entries(TYPES), v.type)}</select>`)}
      ${text('name', 'Name the customer will see', { required: '', placeholder: 'Main air conditioner' })}
      ${text('make', 'Make', { required: '', list: 'makes' })}<datalist id="makes">${company.brands.map((b) => html`<option value="${b}"></option>`)}</datalist>
      ${text('model', 'Model number', { required: '', autocapitalize: 'characters', autocomplete: 'off' })}
      ${text('serial', 'Serial number', { required: '', autocapitalize: 'characters', autocomplete: 'off' })}
      ${text('capacity', 'Capacity', { placeholder: '3 ton' })}
      ${text('efficiency', 'Efficiency', { placeholder: '16 SEER2' })}
      ${field('Refrigerant', html`<select name="refrigerant">${options([...same(withCurrent(['R-410A', 'R-454B', 'R-32', 'R-22'], v.refrigerant)), ['', 'None or not known']], v.refrigerant)}</select>`)}
      ${field('Where is it?', html`<select name="zone">${options(zones, v.zone)}</select>`)}
      ${text('spot', 'Exact spot', { placeholder: 'North side, behind the fence' })}
      ${text('installed', 'Installed on', { type: 'date', max: today() })}
      ${text('warrantyUntil', 'Warranty until', { type: 'date' })}
      ${text('filter', 'Filter size', { placeholder: '20x25x1', autocomplete: 'off', hint: 'Leave empty if it has none' })}
      ${field('Change filter every', html`<select name="filterEvery">${options([['30', '30 days'], ['60', '60 days'], ['90', '90 days'], ['180', '6 months']], String(v.filterEvery || 90))}</select>`)}
      ${unit && text('filterChanged', 'Filter last changed', { type: 'date', max: today() })}
      ${text('nextService', 'Next maintenance', { type: 'date' })}</div>
    <div class="row"><button class="btn accent">${unit ? 'Save changes' : 'Save unit'}</button>${unit && html`<a class="btn quiet" href="${back}">Cancel</a>`}</div></form>`;
}

// `visit` is set when the office corrects a visit that was already logged. `office` adds who did it and when.
export function visitForm(p, { visit, job, checked = [], back, office } = {}) {
  if (visit && !draft.unit.visit) { draft.unit = { ...db.unit(visit.unitIds[0]), visit: visit.id }; draft.photos = [...visit.photos]; }
  const units = db.unitsAt(p.id);
  const gone = (visit?.unitIds || []).map(db.unit).filter((u) => u && !units.includes(u));
  const tasks = [...TASKS, ...(visit?.tasks || []).filter((t) => !TASKS.includes(t))];
  return html`<form data-form="visit" class="form"><input type="hidden" name="id" value="${visit?.id || ''}"><input type="hidden" name="propertyId" value="${p.id}"><input type="hidden" name="jobId" value="${job?.id || ''}"><input type="hidden" name="back" value="${back}">
    ${office && html`<div class="cols">${field('Technician', html`<select name="techId">${techOptions(visit?.techId || db.technicians()[0]?.id)}</select>`)}${field('Date', html`<input type="date" name="date" max="${today()}" value="${visit?.date || today()}" required>`)}</div>`}
    <fieldset><legend>Units worked on</legend>${unitChecks([...units, ...gone], visit ? visit.unitIds : checked)}</fieldset>
    ${field('Type of work', html`<select name="kind">${options(same(withCurrent(WORK, visit?.kind)), visit?.kind || 'Maintenance')}</select>`)}
    <fieldset><legend>What was done</legend><div class="checks">${tasks.map((t) => html`<label><input type="checkbox" name="tasks" value="${t}"${visit?.tasks.includes(t) ? html` checked` : ''}><span>${t}</span></label>`)}</div></fieldset>
    ${field('Parts used', html`<input name="parts" value="${visit?.parts || ''}">`)}
    ${field('Summary', html`<textarea name="summary" rows="4" required>${visit?.summary || ''}</textarea>`, 'The customer reads this')}
    ${field('Staff note', html`<textarea name="staffNote" rows="3">${visit?.staffNote || ''}</textarea>`, 'Only technicians and the office see this')}
    ${photoField('Before and after, or a part you replaced.')}
    ${!visit && field('Next maintenance', html`<input type="date" name="nextService" value="${nextDue()}">`)}
    <div class="row"><button class="btn accent">${visit ? 'Save changes' : 'Save visit'}</button>${visit && html`<a class="btn quiet" href="${back}">Cancel</a>`}</div></form>`;
}

const JOBS = ['Maintenance', 'Repair', 'Not cooling', 'Inspection', 'Installation', 'Quote for a new unit', 'First visit', 'Something else'];
export const jobUnits = (propertyId, checked) => { const units = db.unitsAt(propertyId); return units.length ? unitChecks(units, checked) : html`<p class="hint">No units recorded at this address yet.</p>`; };
// Book a visit, or change every part of one that is booked.
export function jobForm({ job, propertyId, unitIds = [], kind = 'Maintenance', callKey, back }) {
  const v = job || { propertyId, unitIds, kind, date: today(), time: '09:00', note: '', techId: db.technicians()[0]?.id };
  const clock24 = /^\d/.test(v.time) ? v.time : '09:00';
  return html`<form data-form="job" class="form"><input type="hidden" name="id" value="${job?.id || ''}"><input type="hidden" name="callKey" value="${callKey || ''}"><input type="hidden" name="back" value="${back}">
    <div class="cols three">${field('Day', html`<input type="date" name="date" value="${v.date}"${job ? '' : html` min="${today()}"`} required>`)}${field('Time', html`<input type="time" name="time" value="${clock24}" required>`)}${field('Technician', html`<select name="techId">${techOptions(v.techId)}</select>`)}</div>
    ${field('Type of visit', html`<select name="kind">${options(same(withCurrent(JOBS, v.kind)), v.kind)}</select>`)}
    ${field('Customer and address', html`<select name="propertyId" data-change="job-address">${addressOptions(v.propertyId)}</select>`)}
    <fieldset><legend>Units</legend><div data-job-units>${jobUnits(v.propertyId, v.unitIds)}</div></fieldset>
    ${field('Note for the technician', html`<textarea name="note" rows="4">${v.note}</textarea>`, 'The customer does not see this')}
    <div class="row"><button class="btn accent">${job ? 'Save changes' : 'Book visit'}</button><a class="btn quiet" href="${back}">Cancel</a></div></form>`;
}
