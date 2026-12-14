// Drawings used in place of photographs in the sample data, plus the house picture.
import { html, raw } from './ui.js';

export const TYPES = {
  ac: 'Air conditioner',
  heatpump: 'Heat pump',
  furnace: 'Furnace',
  handler: 'Air handler',
  minisplit: 'Ductless mini split',
  wshp: 'Water source heat pump',
  package: 'Package unit',
  other: 'Other equipment',
};
// What kind of property an address is. Only the office can change it.
export const KINDS = { house: 'House', townhouse: 'Townhouse', condo: 'Condo or apartment', business: 'Business' };
export const ZONES = {
  outside: 'Outside',
  roof: 'Roof',
  attic: 'Attic',
  upstairs: 'Upstairs',
  main: 'Main floor',
  garage: 'Garage',
  basement: 'Basement',
};

const louvers = (x, w, y0, y1, step = 8) => {
  let d = '';
  for (let y = y0; y <= y1; y += step) d += `M${x} ${y}h${w}`;
  return `<path d="${d}" stroke="#8fa3a1" stroke-width="3"/>`;
};
const fan = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#31474a"/><g stroke="#c9d6d4" stroke-width="2" fill="none"><circle cx="${cx}" cy="${cy}" r="${r * 0.7}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.4}"/><path d="M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}"/></g>`;

// Each drawing fills a 100 x 100 box and stands on its bottom edge.
const equipment = {
  ac: `<rect x="5" y="94" width="90" height="6" fill="#a7aeab"/><rect x="11" y="26" width="78" height="68" rx="4" fill="#dde5e3"/>${louvers(18, 64, 42, 84)}<ellipse cx="50" cy="26" rx="39" ry="10" fill="#c3cecb"/><ellipse cx="50" cy="25" rx="31" ry="7" fill="#31474a"/><path d="M19 25h62M50 18v14M28 20l44 10M72 20L28 30" stroke="#c9d6d4" stroke-width="1.5"/>`,
  heatpump: `<path d="M16 92v8M84 92v8" stroke="#7d8a88" stroke-width="6"/><rect x="7" y="22" width="86" height="70" rx="4" fill="#e4e9e7"/>${fan(40, 57, 27)}<path d="M74 34h13M74 42h13M74 50h13" stroke="#8fa3a1" stroke-width="3"/><rect x="73" y="66" width="14" height="18" fill="#c3cecb"/>`,
  furnace: `<path d="M62 18V0" stroke="#b3bdbb" stroke-width="10"/><rect x="22" y="14" width="56" height="86" rx="3" fill="#ccd5d2"/><rect x="28" y="20" width="44" height="34" fill="#e4e9e7"/><rect x="28" y="59" width="44" height="35" fill="#e4e9e7"/><rect x="40" y="66" width="20" height="10" rx="2" fill="#31474a"/><path d="M44 76c0-5 3-4 3-8 3 2 3 5 3 8M51 76c0-4 2-4 2-7 3 2 4 4 3 7" fill="#ff8a3d"/><path d="M34 27h32M34 33h32M34 39h32" stroke="#8fa3a1" stroke-width="2.5"/>`,
  handler: `<path d="M34 14V2h32v12" fill="#b3bdbb"/><rect x="22" y="14" width="56" height="86" rx="3" fill="#dde5e3"/><rect x="29" y="22" width="42" height="36" fill="#31474a"/><path d="M33 54l6-28 6 28 6-28 6 28 6-28 5 28" stroke="#d98a52" stroke-width="3" fill="none"/><rect x="29" y="64" width="42" height="28" fill="#c3cecb"/><path d="M34 71h32M34 78h32M34 85h32" stroke="#8fa3a1" stroke-width="2.5"/>`,
  minisplit: `<rect x="3" y="18" width="94" height="34" rx="7" fill="#f7faf9" stroke="#b3bdbb" stroke-width="2"/><path d="M10 43h80" stroke="#31474a" stroke-width="5" stroke-linecap="round"/><circle cx="87" cy="27" r="2.5" fill="#2fb886"/><path d="M24 62c0 8-6 8-6 16M50 62c0 8-6 8-6 16M76 62c0 8-6 8-6 16" stroke="#8ec5d6" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  wshp: `<path d="M16 14V2h22v12" fill="#b3bdbb"/><rect x="16" y="14" width="58" height="86" rx="3" fill="#dde5e3"/><rect x="22" y="20" width="46" height="38" fill="#c3cecb"/><path d="M27 28h36M27 36h36M27 44h36M27 52h36" stroke="#8fa3a1" stroke-width="2.5"/><rect x="22" y="64" width="46" height="30" fill="#eef1f0"/><path d="M74 70h14V100" stroke="#3f8fc4" stroke-width="5" fill="none"/><path d="M74 84h6v16" stroke="#e0663a" stroke-width="5" fill="none"/>`,
  package: `<rect x="2" y="94" width="96" height="6" fill="#a7aeab"/><rect x="4" y="40" width="92" height="54" rx="3" fill="#dde5e3"/>${fan(28, 67, 19)}${louvers(54, 36, 50, 86)}<rect x="60" y="28" width="26" height="12" fill="#b3bdbb"/>`,
  other: `<rect x="14" y="24" width="72" height="76" rx="4" fill="#dde5e3"/><circle cx="50" cy="52" r="14" fill="#31474a"/><path d="M50 52l7-8" stroke="#fff" stroke-width="3"/><path d="M28 80h44M28 88h30" stroke="#8fa3a1" stroke-width="3"/>`,
};
const drawn = (type) => (equipment[type] || equipment.other).replace(/\.500/g, '.5');
export const unitIcon = (type) => raw(`<svg viewBox="0 0 100 100" aria-hidden="true">${drawn(type)}</svg>`);

const indoors = (x) => `<rect width="400" height="300" fill="#e8e1d5"/><rect y="236" width="400" height="64" fill="#b9ab95"/><path d="M0 60h${x}v-60M400 60h-90v-60" stroke="#c9beab" stroke-width="26" fill="none"/>`;
const outdoors = `<rect width="400" height="300" fill="#cfe3e6"/><rect width="400" height="216" fill="#d9c8b4"/><path d="M0 27h400M0 54h400M0 81h400M0 108h400M0 135h400M0 162h400M0 189h400" stroke="#c7b39b" stroke-width="3"/><rect y="216" width="400" height="84" fill="#7fa566"/><path d="M0 216h400" stroke="#6b9155" stroke-width="6"/>`;

// The "photo" shown for a unit that has no real picture.
const sceneArt = (type) => {
  const out = type === 'ac' || type === 'heatpump' || type === 'package';
  const wall = type === 'minisplit';
  const bg = out ? outdoors : wall ? '<rect width="400" height="300" fill="#dfe8e2"/><rect y="262" width="400" height="38" fill="#b9ab95"/><rect x="40" y="206" width="180" height="62" rx="10" fill="#7c9490"/>' : indoors(88);
  const [x, y, s] = wall ? [118, 26, 170] : [96, 62, 208];
  return `${bg}<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 100 100">${drawn(type)}</svg>`;
};
const filterArt = `<rect width="400" height="300" fill="#b9ab95"/><g transform="rotate(-7 200 150)"><rect x="70" y="50" width="260" height="200" fill="#8f7a5c"/><rect x="84" y="64" width="232" height="172" fill="#9d9788"/><path d="M98 64v172M118 64v172M138 64v172M158 64v172M178 64v172M198 64v172M218 64v172M238 64v172M258 64v172M278 64v172M298 64v172" stroke="#6f6a5e" stroke-width="7"/><ellipse cx="200" cy="150" rx="88" ry="58" fill="#4c473d" opacity=".45"/></g>`;

const plateArt = (u) => {
  const row = (y, k, v) => html`<text x="62" y="${y}" font-size="13" fill="#4c5a58">${k}</text><text x="62" y="${y + 21}" font-size="21" font-weight="700" fill="#14211f">${v}</text>`;
  return html`<rect width="400" height="300" fill="#aab5b2"/><g transform="rotate(-1.5 200 150)" font-family="'Barlow Semi Condensed',Arial,sans-serif">
    <rect x="38" y="30" width="324" height="240" rx="8" fill="#eef1f0" stroke="#7d8a88" stroke-width="2"/>
    <g fill="#8fa3a1"><circle cx="51" cy="43" r="4"/><circle cx="349" cy="43" r="4"/><circle cx="51" cy="257" r="4"/><circle cx="349" cy="257" r="4"/></g>
    <text x="62" y="70" font-size="24" font-weight="800" fill="#14211f">${u.make || 'Manufacturer'}</text><path d="M62 82h276" stroke="#14211f" stroke-width="2"/>
    ${row(104, 'Model', u.model || 'Not recorded')}${row(152, 'Serial', u.serial || 'Not recorded')}${row(200, 'Refrigerant', u.refrigerant || 'None')}
    <path d="M236 206h88M236 206v38" stroke="none"/><g fill="#14211f">${raw([0, 4, 10, 13, 20, 24, 27, 34, 40, 43, 50, 57, 60, 66, 72, 76, 82, 86].map((x, i) => `<rect x="${238 + x}" y="204" width="${i % 3 ? 2 : 4}" height="36"/>`).join(''))}</g></g>`;
};

// A photo is either { src } taken by a person or { art } drawn from the unit's details.
export function photo(p, unit = {}, cls = '') {
  const alt = p.caption || TYPES[unit.type] || 'Photo';
  if (p.src) return html`<img class="photo ${cls}" src="${p.src}" alt="${alt}">`;
  const art = p.art === 'plate' ? plateArt(unit) : raw(p.art === 'filter' ? filterArt : sceneArt(unit.type));
  return html`<svg class="photo ${cls}" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${alt}">${art}</svg>`;
}

const products = {
  filter: '<rect x="18" y="14" width="84" height="72" fill="#c89f6b"/><rect x="25" y="21" width="70" height="58" fill="#f4f7f6"/><path d="M32 21v58M39 21v58M46 21v58M53 21v58M60 21v58M67 21v58M74 21v58M81 21v58M88 21v58" stroke="#c3cecb" stroke-width="3"/>',
  thermostat: '<circle cx="60" cy="50" r="38" fill="#31474a"/><circle cx="60" cy="50" r="30" fill="#14211f"/><path d="M38 62a25 25 0 1 1 44 0" stroke="#ff8a3d" stroke-width="4" fill="none"/><text x="60" y="59" font-size="24" font-weight="700" fill="#fff" text-anchor="middle" font-family="Barlow,Arial">71</text>',
  tablets: '<rect x="34" y="18" width="52" height="68" rx="6" fill="#8ec5d6"/><rect x="38" y="10" width="44" height="12" rx="3" fill="#31474a"/><rect x="34" y="38" width="52" height="28" fill="#f4f7f6"/><circle cx="49" cy="52" r="7" fill="#2fb886"/><circle cx="69" cy="52" r="7" fill="#2fb886"/>',
  pad: '<rect x="26" y="12" width="68" height="76" rx="3" fill="#b3bdbb"/><path d="M30 18l60 14M30 32l60 14M30 46l60 14M30 60l60 14M30 74l50 12M90 18L30 32M90 32L30 46M90 46L30 60M90 60L30 74M90 74L40 86" stroke="#6f7f7c" stroke-width="3"/>',
};
products.box = '<path d="M24 34l36-16 36 16v40L60 90 24 74z" fill="#c89f6b"/><path d="M24 34l36 16 36-16M60 50v40" stroke="#8f6f45" stroke-width="3" fill="none"/>';
export const productArt = (name) => raw(`<svg viewBox="0 0 120 100" aria-hidden="true">${products[name] || products.filter}</svg>`);

/* ---------- the home: a cutaway with every unit in its place ---------- */
// Each place holds a few units: y is the floor they stand on, s their size, x where each one goes.
const places = {
  house: {
    attic: { y: 117, s: 58, x: [136, 197, 258] },
    upstairs: { y: 209, s: 78, x: [300, 208, 112] },
    main: { y: 309, s: 78, x: [300, 208, 112] },
    garage: { y: 309, s: 84, x: [402, 446] },
    roof: { y: 205, s: 56, x: [418, 392] },
    basement: { y: 393, s: 72, x: [86, 178, 270, 362] },
    outside: { y: 311, s: 66, x: [510, 574] },
  },
  townhouse: {
    roof: { y: 91, s: 64, x: [226, 318, 410] },
    upstairs: { y: 203, s: 78, x: [412, 322, 222] },
    main: { y: 309, s: 78, x: [308, 222] },
    garage: { y: 309, s: 82, x: [409, 420] },
    outside: { y: 311, s: 66, x: [510, 574] },
  },
  condo: {
    main: { y: 271, s: 112, x: [84, 300, 400] },
    outside: { y: 271, s: 74, x: [540] },
  },
  business: {
    roof: { y: 139, s: 88, x: [84, 200, 316, 420] },
    main: { y: 309, s: 100, x: [74, 404] },
    outside: { y: 311, s: 70, x: [528, 566] },
  },
};
// Places that make sense for a kind of property, for the forms.
export const zonesFor = (kind) => Object.entries(ZONES).filter(([z]) => (places[kind] || places.house)[z]);
const ink = '#33304a';
const palm = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C-4-40 2-80 10-112" stroke="#8b6a4b" stroke-width="9" fill="none" stroke-linecap="round"/><g fill="none" stroke="#2f7d55" stroke-width="9" stroke-linecap="round"><path d="M10-112C-10-134-38-128-48-104"/><path d="M10-112C-4-142-28-152-50-144"/><path d="M10-112C18-142 40-150 60-138"/><path d="M10-112C32-128 58-118 64-94"/><path d="M10-112C20-104 30-92 30-76"/></g></g>`;

const houseArt = (basement) => `
  <rect y="311" width="640" height="${basement ? 93 : 33}" fill="#8a7358"/><rect y="311" width="640" height="11" fill="#6fa35c"/>
  ${palm(612, 312, 1.45)}${palm(24, 312, 0.95)}
  <path d="M40 118L225 18l185 100z" fill="#efe3d0"/><path d="M30 122L225 14l195 108" fill="none" stroke="${ink}" stroke-width="11" stroke-linejoin="round"/>
  <rect x="60" y="118" width="330" height="94" fill="#f8f0e2"/><rect x="60" y="212" width="330" height="100" fill="#fffaf0"/>
  <rect x="390" y="212" width="110" height="100" fill="#e7e4ea"/><path d="M386 210h122" stroke="${ink}" stroke-width="10"/>
  ${basement ? '<rect x="60" y="312" width="440" height="84" fill="#cfcbc0"/>' : ''}
  <g fill="#a9d8ea" stroke="#fff" stroke-width="4"><rect x="80" y="136" width="36" height="42"/><rect x="80" y="232" width="36" height="46"/><rect x="240" y="136" width="36" height="38"/></g>
  <rect x="126" y="182" width="84" height="28" rx="5" fill="#b99ad1"/><rect x="126" y="170" width="24" height="16" rx="4" fill="#fff"/>
  <rect x="130" y="278" width="80" height="32" rx="8" fill="#6f9490"/><rect x="124" y="264" width="92" height="22" rx="8" fill="#82a7a2"/>
  <path d="M236 310v-62h34v62" fill="#a8744c"/><circle cx="263" cy="281" r="2.5" fill="#fff"/>
  <path d="M60 118v194M60 212h440M0 312h500M390 118v194M500 212v100M60 118h330${basement ? 'M60 312v84h440v-84' : ''}" fill="none" stroke="${ink}" stroke-width="5"/>`;

const condoArt = `
  <rect x="30" y="20" width="490" height="324" fill="#e7e0ee"/><rect x="30" y="92" width="490" height="182" fill="#fffaf0"/>
  <rect x="72" y="104" width="136" height="168" fill="#ece4f2"/><path d="M208 104v168" stroke="${ink}" stroke-width="5"/>
  <path d="M520 274h104" stroke="${ink}" stroke-width="9"/><path d="M524 226h96M540 226v46M560 226v46M580 226v46M600 226v46M620 226v46" stroke="#8fa3a1" stroke-width="3"/>
  <rect x="436" y="116" width="72" height="156" fill="#a9d8ea" stroke="#fff" stroke-width="5"/><path d="M472 116v156" stroke="#fff" stroke-width="4"/>
  <rect x="244" y="232" width="150" height="40" rx="9" fill="#6f9490"/><rect x="236" y="212" width="166" height="32" rx="10" fill="#82a7a2"/>
  <rect x="264" y="128" width="84" height="56" fill="#fff" stroke="${ink}" stroke-width="3"/><path d="M268 180l22-26 18 14 16-20 20 32z" fill="#b99ad1"/>
  <g fill="#a9d8ea"><rect x="72" y="34" width="60" height="44"/><rect x="172" y="34" width="60" height="44"/><rect x="272" y="34" width="60" height="44"/><rect x="372" y="34" width="60" height="44"/><rect x="72" y="290" width="60" height="44"/><rect x="172" y="290" width="60" height="44"/><rect x="272" y="290" width="60" height="44"/><rect x="372" y="290" width="60" height="44"/></g>
  <path d="M30 20v324M520 20v324M30 92h490M30 274h490" stroke="${ink}" stroke-width="6" fill="none"/>`;

const townhouseArt = `
  <rect y="311" width="640" height="33" fill="#8a7358"/><rect y="311" width="640" height="11" fill="#6fa35c"/>${palm(604, 312, 1.25)}
  <g opacity=".5"><rect x="-10" y="112" width="104" height="200" fill="#e3cdb4"/><rect x="94" y="100" width="106" height="212" fill="#cfdfe2"/><g fill="#fff"><rect x="20" y="134" width="38" height="46"/><rect x="20" y="232" width="38" height="80"/><rect x="126" y="124" width="42" height="46"/><rect x="126" y="232" width="42" height="80"/></g><path d="M94 100v212M-10 110h104M94 98h106" stroke="${ink}" stroke-width="6"/></g>
  <rect x="200" y="96" width="300" height="110" fill="#f8f0e2"/><rect x="200" y="206" width="300" height="106" fill="#fffaf0"/><rect x="400" y="206" width="100" height="106" fill="#e7e4ea"/>
  <g fill="#a9d8ea" stroke="#fff" stroke-width="4"><rect x="216" y="120" width="36" height="42"/><rect x="216" y="224" width="36" height="40"/></g>
  <rect x="262" y="176" width="70" height="28" rx="5" fill="#b99ad1"/><rect x="262" y="164" width="22" height="16" rx="4" fill="#fff"/><path d="M262 310v-62h34v62" fill="#a8744c"/><circle cx="289" cy="281" r="2.5" fill="#fff"/>
  <path d="M200 92v220M500 92v220M200 206h300M400 206v106M190 312h320" fill="none" stroke="${ink}" stroke-width="5"/><path d="M190 95h320" stroke="${ink}" stroke-width="9"/>`;

const businessArt = `
  <rect y="311" width="640" height="33" fill="#9b98a3"/><path d="M20 334h60M120 334h60M220 334h60M320 334h60M420 334h60M520 334h60" stroke="#fff" stroke-width="3"/>${palm(612, 312, 1.3)}
  <rect x="50" y="144" width="470" height="168" fill="#fffaf0"/><rect x="50" y="144" width="470" height="44" fill="#e7e0ee"/>
  <rect x="196" y="156" width="180" height="22" rx="4" fill="#b99ad1"/>
  <g fill="#a9d8ea" stroke="#fff" stroke-width="4"><rect x="66" y="212" width="112" height="72"/><rect x="396" y="212" width="112" height="72"/></g>
  <rect x="236" y="218" width="50" height="94" fill="#a9d8ea" stroke="${ink}" stroke-width="4"/><rect x="286" y="218" width="50" height="94" fill="#a9d8ea" stroke="${ink}" stroke-width="4"/><path d="M279 262v16M293 262v16" stroke="${ink}" stroke-width="3"/>
  <path d="M196 188h180l14 22H182z" fill="#6f9490"/><path d="M232 188l-8 22M268 188l-4 22M304 188l4 22M340 188l8 22" stroke="#fff" stroke-width="3"/>
  <path d="M50 140v172M520 140v172M40 312h490" fill="none" stroke="${ink}" stroke-width="5"/><path d="M40 143h490" stroke="${ink}" stroke-width="9"/>`;

// Used when a unit's place does not exist in this kind of property, for example after the type was corrected.
const nearest = { attic: 'upstairs', roof: 'upstairs', basement: 'main', garage: 'main', upstairs: 'main' };
const placeIn = (kind, zone) => { let z = zone; while (z && !places[kind][z]) z = nearest[z]; return z || 'main'; };

export function homePicture(property, units, link) {
  const kind = places[property?.kind] ? property.kind : 'house';
  const basement = kind === 'house' && units.some((u) => u.zone === 'basement');
  const used = {};
  const marks = units.map((u, i) => {
    const key = placeIn(kind, u.zone);
    const z = places[kind][key];
    const n = (used[key] = (used[key] ?? -1) + 1);
    const x = z.x[n % z.x.length];
    const bx = Math.min(x + z.s - 2, 624);
    const by = z.y - z.s * 0.88;
    return html`<a href="${link(u)}" class="spot${Date.now() - (u.at || 0) < 15000 ? ' fresh' : ''}"><title>${i + 1}. ${u.name}, ${ZONES[u.zone]}</title>
      <rect x="${x - 3}" y="${z.y - z.s - 3}" width="${z.s + 6}" height="${z.s + 4}" rx="6" class="halo"/>
      <svg x="${x}" y="${z.y - z.s}" width="${z.s}" height="${z.s}" viewBox="0 0 100 100">${raw(drawn(u.type))}</svg>
      <circle cx="${bx}" cy="${by}" r="14" class="badge"/><text x="${bx}" y="${by + 6.5}" text-anchor="middle" class="badge-n">${i + 1}</text></a>`;
  });
  return html`<svg class="house" viewBox="0 0 640 ${basement ? 404 : 344}" role="group" aria-label="Where each unit is">${raw({ condo: condoArt, townhouse: townhouseArt, business: businessArt }[kind] || houseArt(basement))}${marks}</svg>`;
}
