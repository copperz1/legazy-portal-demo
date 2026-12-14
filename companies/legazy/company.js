// Legazy Air Conditioning. Name, contact details, logo, photo and colors are from legazyac.com.
// The technicians and the product prices are samples, to be replaced with the real ones.
export default {
  id: 'legazy',
  name: 'Legazy Air Conditioning',
  shortName: 'Legazy',
  logo: 'companies/legazy/logo-white.png', // drawn on the brand color, so use a light version
  photo: { src: 'companies/legazy/vans.jpg', alt: 'Three purple Legazy Air Conditioning vans' },
  colors: { brand: '#662d91', dark: '#441e60', accent: '#ff5832' },
  website: 'https://legazyac.com/',
  phone: '305-521-0966',
  email: 'info@legazyac.com',
  address: '7776 NW 64th St, Miami, FL 33166',
  facts: ['24 hour emergency service', 'Commercial and residential', 'Free estimates'],
  areas: ['Doral', 'Miami Beach', 'Hialeah', 'Coral Gables', 'Kendall'],
  brands: ['Carrier', 'ClimateMaster', 'Comforstar', 'Goodman', 'LG', 'Rheem', 'Runtru by Trane'],
  // Starting values for the office's settings page
  serviceEvery: 6, // months between maintenance visits
  replaceAge: 12, // years before a unit is listed for a replacement quote
  warrantyNotice: 90, // days before a warranty ends
  technicians: [
    { id: 't1', name: 'Marcus Reyes' },
    { id: 't2', name: 'Priya Shah' },
    { id: 't3', name: 'Tom Becker' },
  ],
  // Products with a `size` are suggested to customers whose units take that filter.
  products: [
    { sku: 'F20251', name: 'Pleated filter 20x25x1', size: '20x25x1', art: 'filter', price: 12, note: 'MERV 8, for a standard air handler.' },
    { sku: 'F16201', name: 'Pleated filter 16x20x1', size: '16x20x1', art: 'filter', price: 11, note: 'MERV 8, common in condo closet units.' },
    { sku: 'F20201', name: 'Pleated filter 20x20x1', size: '20x20x1', art: 'filter', price: 12, note: 'MERV 8, for a standard air handler.' },
    { sku: 'DRAIN', name: 'Drain line tablets, 6 pack', art: 'tablets', price: 16, note: 'Helps keep the condensate line clear.' },
    { sku: 'TSTAT', name: 'Wi-Fi thermostat', art: 'thermostat', price: 189, note: 'We can install it on your next visit.' },
    { sku: 'WASH', name: 'Mini split filter set', art: 'pad', price: 24, note: 'Washable replacement pair.' },
  ],
};
