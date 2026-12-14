// Who is looking, and half-finished work. Per tab; the real service would get this from sign-in.
const KEY = 'hvac-portal-demo:session';
export const session = { customerId: 'c1', propertyId: null, techId: 't1', filterTech: '', cart: {} };
try { Object.assign(session, JSON.parse(sessionStorage.getItem(KEY) || '{}')); } catch { /* start fresh */ }
export const saveSession = () => { try { sessionStorage.setItem(KEY, JSON.stringify(session)); } catch { /* keep in memory */ } };

// Photos picked in the open form, before it is saved.
export const draft = { photos: [], unit: {} };
export const clearDraft = () => { draft.photos = []; draft.unit = {}; };
