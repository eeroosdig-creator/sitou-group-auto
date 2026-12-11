import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, TENANT_SLUG } from '@/lib/env';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const PHONE = /^[0-9+()\s.-]{6,30}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LEAD_KINDS = ['order', 'sale_inquiry', 'contact', 'quote', 'visit', 'owner'];
const DETAIL_KEYS = ['model', 'budget', 'year', 'origin', 'asset', 'place', 'expected'];

const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const links = (s: string) => (s.toLowerCase().match(/https?:\/\/|www\./g) ?? []).length;
const clientIp = (req: NextRequest) =>
  req.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0].trim() || null;

async function verifyTurnstile(token: string, ip: string | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true;
  if (!token) return false;
  const body = new URLSearchParams({ secret, response: token });
  if (ip) body.set('remoteip', ip);
  try {
    const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    const j = (await r.json()) as { success?: boolean };
    return !!j.success;
  } catch { return false; }
}

export async function POST(req: NextRequest) {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) return fail('Service indisponible. Écrivez-nous sur WhatsApp.', 503);

  const raw = await req.text();
  if (raw.length > 20000) return fail('Demande trop volumineuse.', 413);
  let body: { type?: string; row?: Record<string, unknown>; token?: string; elapsed?: number };
  try { body = JSON.parse(raw); } catch { return fail('Demande invalide.'); }
  const row = body.row ?? {};
  if (typeof body.elapsed === 'number' && body.elapsed < 2000) return fail('Envoi trop rapide. Vérifiez votre saisie puis réessayez.');

  const ip = clientIp(req);
  if (!(await verifyTurnstile(str(body.token, 4096), ip))) return fail('Vérification anti-robot échouée. Rechargez la page et réessayez.');

  const db = createClient(SUPABASE_URL, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: tenant } = await db.from('tenants').select('id,is_active').eq('slug', TENANT_SLUG).maybeSingle();
  if (!tenant?.is_active) return fail('Service indisponible.', 503);

  const name = str(row.customer_name ?? row.name, 120);
  const phone = str(row.customer_phone ?? row.phone, 30);
  const email = str(row.customer_email ?? row.email, 200);
  if (name.length < 2 || /http|www\./i.test(name)) return fail('Indiquez votre nom.');
  if (!PHONE.test(phone)) return fail('Indiquez un numéro de téléphone valide.');
  if (email && !EMAIL.test(email)) return fail('Adresse email invalide.');

  let table: 'bookings' | 'leads';
  let record: Record<string, unknown>;

  if (body.type === 'booking') {
    const start = str(row.start_date, 10), end = str(row.end_date, 10);
    const vehicleId = str(row.vehicle_id, 36), apartmentId = str(row.apartment_id, 36);
    const notes = str(row.notes, 1000);
    if (!DATE.test(start) || !DATE.test(end) || end < start) return fail('Dates invalides.');
    if (start < new Date(Date.now() - 86400000).toISOString().slice(0, 10)) return fail('La date de début est passée.');
    const days = Math.round((Date.parse(end) - Date.parse(start)) / 86400000) + 1;
    if (days > 365) return fail('Durée trop longue. Contactez-nous.');
    if (links(notes) > 0) return fail('Les liens ne sont pas acceptés.');
    if (!!vehicleId === !!apartmentId || (vehicleId && !UUID.test(vehicleId)) || (apartmentId && !UUID.test(apartmentId))) return fail('Demande invalide.');

    let unit: number | null = null;
    if (vehicleId) {
      const { data: v } = await db.from('vehicles').select('price').eq('id', vehicleId).eq('tenant_id', tenant.id).eq('listing_type', 'rent').eq('status', 'available').maybeSingle();
      if (!v) return fail('Ce véhicule n’est plus disponible.');
      unit = v.price;
    } else {
      const { data: a } = await db.from('apartments').select('price_night,price_month').eq('id', apartmentId).eq('tenant_id', tenant.id).eq('listing_type', 'furnished_rent').eq('status', 'available').maybeSingle();
      if (!a) return fail('Ce logement n’est plus disponible.');
      unit = a.price_night ?? (a.price_month ? Math.round(a.price_month / 30) : null);
    }
    table = 'bookings';
    record = {
      tenant_id: tenant.id, vehicle_id: vehicleId || null, apartment_id: apartmentId || null, start_date: start, end_date: end,
      customer_name: name, customer_phone: phone, customer_email: email || null, notes: notes || null,
      total_price: unit != null ? unit * days : null, status: 'pending',
    };
  } else if (body.type === 'lead') {
    const kind = str(row.kind, 20);
    if (!LEAD_KINDS.includes(kind)) return fail('Demande invalide.');
    const message = str(row.message, 2000);
    if (links(message) > 2) return fail('Trop de liens dans le message.');
    const vehicleId = str(row.vehicle_id, 36), apartmentId = str(row.apartment_id, 36);
    if ((vehicleId && !UUID.test(vehicleId)) || (apartmentId && !UUID.test(apartmentId))) return fail('Demande invalide.');
    if (vehicleId) { const { data } = await db.from('vehicles').select('id').eq('id', vehicleId).eq('tenant_id', tenant.id).maybeSingle(); if (!data) return fail('Annonce introuvable.'); }
    if (apartmentId) { const { data } = await db.from('apartments').select('id').eq('id', apartmentId).eq('tenant_id', tenant.id).maybeSingle(); if (!data) return fail('Annonce introuvable.'); }
    const rawDetails = (row.details && typeof row.details === 'object' ? row.details : {}) as Record<string, unknown>;
    const details: Record<string, string> = {};
    for (const k of DETAIL_KEYS) { const v = str(rawDetails[k], 100); if (v) details[k] = v; }
    table = 'leads';
    record = { tenant_id: tenant.id, kind, vehicle_id: vehicleId || null, apartment_id: apartmentId || null, name, phone, email: email || null, message: message || null, details, status: 'new' };
  } else {
    return fail('Demande invalide.');
  }

  const { data: allowed, error: rlErr } = await db.rpc('rate_limit_check', { p_ip: ip, p_phone: phone });
  if (rlErr) return fail('Envoi impossible pour le moment. Réessayez ou écrivez-nous sur WhatsApp.', 500);
  if (allowed === false) return fail('Trop de demandes en peu de temps. Réessayez dans quelques minutes ou écrivez-nous sur WhatsApp.', 429);

  const { error } = await db.from(table).insert(record);
  if (error) return fail('Envoi impossible pour le moment. Réessayez ou écrivez-nous sur WhatsApp.', 500);
  return NextResponse.json({ ok: true });
}
