import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = url && key ? createClient(url, key) : null;
const STORE = 'invoice-studio-v1';
const initial = { invoices: [], clients: [], settings: { businessName: 'Northstar Studio', email: 'hello@northstar.studio', address: 'Nairobi, Kenya', phone: '+254 712 345 678', currency: 'KES', terms: 'Payment due within 14 days.', notes: 'Thank you for your business.' } };
export function readStore() { try { return { ...initial, ...JSON.parse(localStorage.getItem(STORE) || '{}') }; } catch { return initial; } }
export function writeStore(data) { localStorage.setItem(STORE, JSON.stringify(data)); }
export function makeNumber(invoices) { const year = new Date().getFullYear(); const n = invoices.filter(x => String(x.number).includes(String(year))).length + 1; return `INV-${year}-${String(n).padStart(3, '0')}`; }
export function money(value, currency = 'KES') { try { return new Intl.NumberFormat('en', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number(value) || 0); } catch { return `${currency} ${(Number(value) || 0).toFixed(2)}`; } }
export function calc(items = [], paid = 0, extra = 0) {
  const subtotal = items.reduce((sum, item) => sum + Math.max(0, Number(item.qty) || 0) * Math.max(0, Number(item.price) || 0), 0);
  const discount = items.reduce((sum, item) => sum + Math.max(0, Number(item.discount) || 0), 0);
  const tax = items.reduce((sum, item) => sum + Math.max(0, (Math.max(0, Number(item.qty) || 0) * Math.max(0, Number(item.price) || 0) - Math.max(0, Number(item.discount) || 0)) * (Math.max(0, Number(item.tax) || 0) / 100)), 0);
  const total = Math.max(0, subtotal - discount + tax + (Number(extra) || 0));
  return { subtotal, discount, tax, total, paid: Number(paid) || 0, balance: Math.max(0, total - (Number(paid) || 0)) };
}
export function statusOf(invoice) { if (invoice.status === 'Draft' || invoice.status === 'Cancelled') return invoice.status; const { balance } = calc(invoice.items, invoice.paid, invoice.extra); if (balance <= 0) return 'Paid'; if (Number(invoice.paid) > 0) return 'Partially paid'; if (invoice.dueDate && invoice.dueDate < new Date().toISOString().slice(0, 10)) return 'Overdue'; return invoice.status === 'Sent' ? 'Sent' : 'Draft'; }
function fromBusiness(b = {}) { return { businessName: b.business_name || initial.settings.businessName, email: b.email || initial.settings.email, address: b.address || initial.settings.address, phone: b.phone || initial.settings.phone, website: b.website || '', kraPin: b.kra_pin || '', currency: b.currency || initial.settings.currency, paymentTerms: b.payment_terms || '14 days', numberFormat: b.number_format || 'INV-YYYY-###', terms: b.terms || initial.settings.terms, notes: b.notes || initial.settings.notes, paymentInstructions: b.payment_instructions || '', brandColor: b.brand_color || '#315caa', logo: b.logo_url || '' }; }
export async function loadData() {
  if (supabase) { const { data: { user }, error: authError } = await supabase.auth.getUser(); if (authError) throw authError;
    if (user) { const [i, c, s] = await Promise.all([supabase.from('invoices').select('*, invoice_items(*), payments(*)').order('created_at', { ascending: false }), supabase.from('clients').select('*').order('name'), supabase.from('businesses').select('*').limit(1).maybeSingle()]); if (i.error) throw i.error; if (c.error) throw c.error; if (s.error) throw s.error;
      const invoices = (i.data || []).map(row => ({ id: row.id, number: row.invoice_number, client: row.client_name, clientEmail: row.client_email, clientAddress: row.client_address, issueDate: row.issue_date, dueDate: row.due_date, status: row.status, currency: row.currency || 'KES', reference: row.reference, notes: row.notes, terms: row.terms, items: (row.invoice_items || []).map(x => ({ id: x.id, description: x.description, qty: x.quantity, price: x.unit_price, discount: x.discount, tax: x.tax_rate })), extra: Number(row.extra_amount || 0), paid: (row.payments || []).reduce((n, p) => n + Number(p.amount), 0) }));
      const settings = { ...initial.settings, ...fromBusiness(s.data || {}) };
      if (s.data?.logo_path) { const { data: signed, error } = await supabase.storage.from('business-logos').createSignedUrl(s.data.logo_path, 3600); if (!error) settings.logo = signed.signedUrl; }
      return { invoices, clients: c.data || [], settings, online: true }; }
  }
  return { ...readStore(), online: false };
}
export async function saveInvoice(data, current) {
  const old = current.invoices.find(x => x.id === data.id);
  if (supabase) { const { data: { user } } = await supabase.auth.getUser(); if (user) {
    const row = { user_id: user.id, invoice_number: data.number, client_name: data.client, client_email: data.clientEmail, client_address: data.clientAddress, issue_date: data.issueDate, due_date: data.dueDate, status: data.status, currency: data.currency, extra_amount: data.extra || 0, reference: data.reference, notes: data.notes, terms: data.terms };
    const result = data.id ? await supabase.from('invoices').update(row).eq('id', data.id).select().single() : await supabase.from('invoices').insert(row).select().single(); if (result.error) throw result.error;
    const { error: deleteError } = await supabase.from('invoice_items').delete().eq('invoice_id', result.data.id); if (deleteError) throw deleteError;
    if (data.items.length) { const { error } = await supabase.from('invoice_items').insert(data.items.map(x => ({ invoice_id: result.data.id, description: x.description, quantity: x.qty, unit_price: x.price, discount: x.discount || 0, tax_rate: x.tax || 0 }))); if (error) throw error; }
    const delta = Math.max(0, Number(data.paid || 0) - Number(old?.paid || 0)); if (delta > 0) { const { error } = await supabase.from('payments').insert({ invoice_id: result.data.id, user_id: user.id, amount: delta, payment_date: new Date().toISOString().slice(0, 10), method: 'Manual entry' }); if (error) throw error; }
    return await loadData();
  } }
  const saved = { ...data, id: data.id || crypto.randomUUID() }; const next = { ...current, invoices: [saved, ...current.invoices.filter(x => x.id !== saved.id)] }; writeStore(next); return next;
}
export async function deleteInvoice(id, current) { if (supabase) { const { data: { user } } = await supabase.auth.getUser(); if (user) { const { error } = await supabase.from('invoices').delete().eq('id', id); if (error) throw error; return await loadData(); } } const next = { ...current, invoices: current.invoices.filter(x => x.id !== id) }; writeStore(next); return next; }
export async function saveSettings(settings, current) {
  let updatedSettings = { ...settings };
  if (supabase) { const { data: { user } } = await supabase.auth.getUser(); if (user) { const { data: business, error: findError } = await supabase.from('businesses').select('id, logo_path').limit(1).maybeSingle(); if (findError) throw findError; let logoPath = business?.logo_path || null;
      if (settings.logoFile) { const file = settings.logoFile; logoPath = `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '_')}`; const { error } = await supabase.storage.from('business-logos').upload(logoPath, file, { upsert: true, contentType: file.type }); if (error) throw error; }
      const row = { user_id: user.id, business_name: settings.businessName, email: settings.email, address: settings.address, phone: settings.phone, website: settings.website, kra_pin: settings.kraPin, currency: settings.currency, payment_terms: settings.paymentTerms, number_format: settings.numberFormat, terms: settings.terms, notes: settings.notes, payment_instructions: settings.paymentInstructions, brand_color: settings.brandColor, logo_path: logoPath }; const result = business ? await supabase.from('businesses').update(row).eq('id', business.id) : await supabase.from('businesses').insert(row); if (result.error) throw result.error;
      const { data: refreshed } = await supabase.storage.from('business-logos').createSignedUrl(logoPath, 3600); updatedSettings.logo = refreshed?.signedUrl || '';
    } else { delete updatedSettings.logoFile; } }
  delete updatedSettings.logoFile;
  const next = { ...current, settings: updatedSettings }; writeStore(next); return next;
}
