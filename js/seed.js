// Made-up customers, units and visits. Dates are counted from the day the demo is first opened.
import { today, addDays } from './ui.js';
import { company } from '../companies/index.js';

const ago = (days) => addDays(today(), -days);
const ahead = (days) => addDays(today(), days);
const yr = (n) => Math.round(n * 365.25);
const pics = () => [{ art: 'scene', caption: 'The unit' }, { art: 'plate', caption: 'Data plate' }];

const [A, B, C, D, E] = company.areas;

export const seed = () => ({
  openedOn: today(),
  tour: {},
  settings: {}, // what the office changed on its settings page; everything else comes from the company file
  calls: {}, // reasons to call that the office postponed, booked or turned down
  customers: [
    { id: 'c1', name: 'Dana Whitfield', email: 'dana@whitfield.example', phone: '(555) 010-0123', since: ago(yr(6.1)) },
    { id: 'c2', name: 'Owen Castellano', email: 'owen@castellano.example', phone: '(555) 010-0131', since: ago(yr(9)) },
    { id: 'c3', name: 'Grace Okafor', email: 'grace@okafor.example', phone: '(555) 010-0155', since: ago(yr(9.9)) },
    { id: 'c4', name: 'Lori and Hank Brandt', email: 'brandt@brandt.example', phone: '(555) 010-0168', since: ago(3) },
    { id: 'c5', name: 'Seagrape Dental', email: 'office@seagrape.example', phone: '(555) 010-0174', since: ago(yr(3.1)) },
  ],
  properties: [
    { id: 'p1', customerId: 'c1', kind: 'house', label: '', address: '1418 Sandpiper Lane', city: A, access: 'Side gate sticks, lift and push. Friendly dog in the yard.' },
    { id: 'p2', customerId: 'c1', kind: 'condo', label: 'Rental', address: '90 Bayline Drive, Unit 1204', city: B, access: 'Check in with the front desk. Tenant works nights, call after 2 pm.' },
    { id: 'p3', customerId: 'c2', kind: 'townhouse', label: '', address: '2205 Mango Court, Unit 3', city: C, access: 'Ladder needed for the roof unit.' },
    { id: 'p4', customerId: 'c3', kind: 'house', label: '', address: '9 Banyan Circle', city: D, access: 'Gate code is in the job note on the day.' },
    { id: 'p5', customerId: 'c4', kind: 'house', label: '', address: '640 Heron Way', city: E, access: 'New customer, first visit.' },
    { id: 'p6', customerId: 'c5', kind: 'business', label: 'Clinic', address: '3300 Coral Plaza, Suite 2', city: A, access: 'Roof hatch key is at reception. Closed on Wednesdays.' },
  ],
  units: [
    { id: 'u1', propertyId: 'p1', name: 'Main air conditioner', type: 'ac', make: 'Carrier', model: '24ACC648A003', serial: '4719E08821', zone: 'outside', spot: 'North side, behind the fence', installed: ago(yr(6.1)), capacity: '4 ton', efficiency: '16 SEER', refrigerant: 'R-410A', filter: '', warrantyUntil: ahead(yr(3.9)), nextService: ahead(0), photos: pics() },
    { id: 'u2', propertyId: 'p1', name: 'Air handler', type: 'handler', make: 'Carrier', model: 'FB4CNP048', serial: '3919A41207', zone: 'garage', spot: 'Back wall of the garage', installed: ago(yr(6.1)), capacity: '4 ton', efficiency: '', refrigerant: 'R-410A', filter: '20x25x1', filterChanged: ago(81), filterEvery: 90, warrantyUntil: ahead(yr(3.9)), nextService: ahead(0), photos: pics() },
    { id: 'u3', propertyId: 'p1', name: 'Bedroom mini split', type: 'minisplit', make: 'LG', model: 'LS120HSV5', serial: '302KCQX0417', zone: 'upstairs', spot: 'Above the bedroom window', installed: ago(yr(2.2)), capacity: '12,000 BTU', efficiency: '21 SEER', refrigerant: 'R-410A', filter: '', warrantyUntil: ahead(yr(7.8)), nextService: ahead(128), photos: pics() },
    { id: 'u4', propertyId: 'p2', name: 'Closet heat pump', type: 'wshp', make: 'ClimateMaster', model: 'TCV030AGC', serial: 'N12093318', zone: 'main', spot: 'Hall closet, left of the door', installed: ago(yr(13.4)), capacity: '2.5 ton', efficiency: '', refrigerant: 'R-410A', filter: '16x20x1', filterChanged: ago(102), filterEvery: 90, warrantyUntil: ago(yr(3.4)), nextService: ago(24), photos: pics() },
    { id: 'u5', propertyId: 'p3', name: 'Rooftop package unit', type: 'package', make: 'Rheem', model: 'RSPM-A036JK', serial: 'F251107392', zone: 'roof', spot: 'Rear half of the roof', installed: ago(yr(15.3)), capacity: '3 ton', efficiency: '13 SEER', refrigerant: 'R-410A', filter: '20x20x1', filterChanged: ago(88), filterEvery: 90, warrantyUntil: ago(yr(5.3)), nextService: ahead(96), photos: pics() },
    { id: 'u6', propertyId: 'p4', name: 'Air conditioner', type: 'ac', make: 'Goodman', model: 'GSX160361', serial: '1702114093', zone: 'outside', spot: 'Back of the house', installed: ago(yr(9.83)), capacity: '3 ton', efficiency: '16 SEER', refrigerant: 'R-410A', filter: '', warrantyUntil: ahead(62), nextService: ahead(41), photos: pics() },
    { id: 'u7', propertyId: 'p4', name: 'Air handler', type: 'handler', make: 'Goodman', model: 'ASPT37C14', serial: '1702107715', zone: 'attic', spot: 'Left of the hatch', installed: ago(yr(9.83)), capacity: '3 ton', efficiency: '', refrigerant: 'R-410A', filter: '20x20x1', filterChanged: ago(33), filterEvery: 90, warrantyUntil: ahead(62), nextService: ahead(41), photos: pics() },
    { id: 'u8', propertyId: 'p6', name: 'Waiting room unit', type: 'package', make: 'Carrier', model: '50VT-C48', serial: '2123C71120', zone: 'roof', spot: 'Front left of the roof', installed: ago(yr(3.1)), capacity: '4 ton', efficiency: '14 SEER', refrigerant: 'R-410A', filter: '20x25x1', filterChanged: ago(49), filterEvery: 60, warrantyUntil: ahead(yr(6.9)), nextService: ahead(70), photos: pics() },
    { id: 'u9', propertyId: 'p6', name: 'Treatment rooms unit', type: 'package', make: 'Carrier', model: '50VT-C60', serial: '2123C71188', zone: 'roof', spot: 'Front right of the roof', installed: ago(yr(3.1)), capacity: '5 ton', efficiency: '14 SEER', refrigerant: 'R-410A', filter: '20x25x1', filterChanged: ago(49), filterEvery: 60, warrantyUntil: ahead(yr(6.9)), nextService: ago(11), photos: pics() },
  ],
  visits: [
    { id: 'v1', propertyId: 'p1', unitIds: ['u1', 'u2', 'u3'], date: ago(181), techId: 't1', kind: 'Maintenance', tasks: ['Cleaned condenser coil', 'Checked refrigerant charge', 'Cleared condensate drain', 'Checked storm tie-downs'], parts: '', summary: 'Tune-up on all three units. Everything is cooling as it should. Washed the outdoor coil and cleared a slow drain on the bedroom unit.', staffNote: 'Capacitor on the main unit reading low, 41 on a 45. Bring a spare next time.', photos: [] },
    { id: 'v2', propertyId: 'p1', unitIds: ['u2'], date: ago(81), techId: 't2', kind: 'Maintenance', tasks: ['Replaced filter', 'Inspected blower'], parts: 'Filter 20x25x1', summary: 'Changed the filter and cleaned the blower compartment. The old filter was fully loaded, so please keep to the 90 day change.', staffNote: '', photos: [{ art: 'filter', caption: 'The filter we took out' }] },
    { id: 'v3', propertyId: 'p1', unitIds: ['u1'], date: ago(472), techId: 't1', kind: 'Repair', tasks: ['Replaced failed part', 'Checked refrigerant charge'], parts: 'Contactor', summary: 'No cooling call. The contactor had failed. Replaced it and watched three full cooling cycles.', staffNote: 'Contactor covered by parts warranty, claim sent in.', photos: [] },
    { id: 'v4', propertyId: 'p1', unitIds: ['u3'], date: ago(yr(2.2)), techId: 't3', kind: 'Installation', tasks: ['Installed unit', 'Set up controls with customer'], parts: 'Line set, wall bracket', summary: 'Installed the bedroom mini split, showed how to use the remote and how to wash the filter.', staffNote: '', photos: [] },
    { id: 'v5', propertyId: 'p2', unitIds: ['u4'], date: ago(204), techId: 't2', kind: 'Maintenance', tasks: ['Cleared condensate drain', 'Replaced filter'], parts: 'Filter 16x20x1', summary: 'Maintenance visit. Running normally, but this unit is past the middle of its expected life.', staffNote: 'Owner open to a replacement quote. Compressor is getting loud.', photos: [] },
    { id: 'v6', propertyId: 'p3', unitIds: ['u5'], date: ago(88), techId: 't3', kind: 'Repair', tasks: ['Replaced failed part', 'Replaced filter'], parts: 'Dual run capacitor 45/5, filter 20x20x1', summary: 'The condenser fan was not starting. Replaced the capacitor and confirmed normal cooling.', staffNote: 'Third repair in two summers. Good candidate for a quote.', photos: [] },
    { id: 'v7', propertyId: 'p4', unitIds: ['u6', 'u7'], date: ago(33), techId: 't2', kind: 'Maintenance', tasks: ['Cleaned condenser coil', 'Replaced filter', 'Tested electrical connections'], parts: 'Filter 20x20x1', summary: 'Seasonal check on both units. No problems found.', staffNote: '', photos: [] },
    { id: 'v8', propertyId: 'p6', unitIds: ['u8', 'u9'], date: ago(49), techId: 't3', kind: 'Maintenance', tasks: ['Replaced filter', 'Inspected blower', 'Tested electrical connections'], parts: '2 filters 20x25x1', summary: 'Changed both filters and checked the electrical connections on the roof units.', staffNote: 'Treatment rooms unit needs its full service before the new year.', photos: [] },
  ],
  jobs: [
    { id: 'j1', sample: true, propertyId: 'p1', unitIds: ['u1', 'u2'], kind: 'Maintenance', techId: 't1', date: today(), time: '09:00', status: 'scheduled', note: 'Twice-yearly maintenance. There is also a newer mini split in the home office that is not in the portal yet. Please add it while you are there.' },
    { id: 'j2', sample: true, propertyId: 'p5', unitIds: [], kind: 'First visit', techId: 't1', date: today(), time: '13:00', status: 'scheduled', note: 'New customer. Photograph and record all equipment.' },
    { id: 'j3', sample: true, propertyId: 'p4', unitIds: ['u6', 'u7'], kind: 'Maintenance', techId: 't2', date: ahead(1), time: '10:00', status: 'scheduled', note: 'Parts warranty is ending soon. Let the customer know.' },
  ],
  requests: [
    { id: 'r1', customerId: 'c2', propertyId: 'p3', unitIds: ['u5'], kind: 'Quote for a new unit', date: ahead(5), time: 'Morning', message: 'The roof unit has needed a few repairs. What would a new one cost?', status: 'new', createdOn: ago(1) },
  ],
  orders: [
    { id: 'o1', customerId: 'c3', items: [{ sku: 'F20201', qty: 4 }], status: 'new', createdOn: ago(0) },
  ],
});
