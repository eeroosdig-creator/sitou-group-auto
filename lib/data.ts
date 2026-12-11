import { cache } from 'react';
import { publicClient } from '@/lib/supabase/server';
import { TENANT_SLUG } from '@/lib/env';
import type { Apartment, BlockedRange, Tenant, Vehicle } from '@/lib/types';

export const getTenant = cache(async (): Promise<Tenant | null> => {
  try {
    const { data } = await publicClient().from('tenants').select('*').eq('slug', TENANT_SLUG).maybeSingle();
    return (data as Tenant | null) ?? null;
  } catch { return null; }
});

export type VehicleFilters = { category?: string; transmission?: string; maxPrice?: number; q?: string };

export async function getVehicles(type: Vehicle['listing_type'], f: VehicleFilters = {}, limit?: number): Promise<Vehicle[]> {
  const tenant = await getTenant();
  if (!tenant) return [];
  try {
    let q = publicClient().from('vehicles').select('*').eq('tenant_id', tenant.id).eq('listing_type', type).neq('status', 'draft');
    if (f.category) q = q.eq('category', f.category);
    if (f.transmission) q = q.eq('transmission', f.transmission);
    if (f.maxPrice) q = q.lte(type === 'sale' ? 'sale_price' : 'price', f.maxPrice);
    if (f.q) q = q.ilike('name', `%${f.q.replace(/[%,]/g, '')}%`);
    q = q.order('is_featured', { ascending: false }).order('sort_order').order('created_at', { ascending: false });
    if (limit) q = q.limit(limit);
    const { data } = await q;
    return (data as Vehicle[]) ?? [];
  } catch { return []; }
}

export async function getVehicle(id: string): Promise<Vehicle | null> {
  const tenant = await getTenant();
  if (!tenant || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const { data } = await publicClient().from('vehicles').select('*').eq('id', id).eq('tenant_id', tenant.id).neq('status', 'draft').maybeSingle();
    return (data as Vehicle | null) ?? null;
  } catch { return null; }
}

export type PropertyFilters = { listing?: Apartment['listing_type']; property?: string; place?: string; max?: number; limit?: number };

export async function getApartments(f: PropertyFilters = {}): Promise<Apartment[]> {
  const tenant = await getTenant();
  if (!tenant) return [];
  try {
    let q = publicClient().from('apartments').select('*').eq('tenant_id', tenant.id).neq('status', 'draft');
    if (f.listing) q = q.eq('listing_type', f.listing);
    if (f.property) q = q.eq('property_type', f.property);
    if (f.place) { const p = f.place.replace(/[%,()]/g, ''); if (p) q = q.or(`city.ilike.%${p}%,district.ilike.%${p}%`); }
    if (f.max && f.listing) q = q.lte(f.listing === 'sale' ? 'price_sale' : f.listing === 'rent' ? 'price_month' : 'price_night', f.max);
    q = q.order('is_featured', { ascending: false }).order('sort_order').order('created_at', { ascending: false });
    if (f.limit) q = q.limit(f.limit);
    const { data } = await q;
    return (data as Apartment[]) ?? [];
  } catch { return []; }
}

export async function getApartment(id: string): Promise<Apartment | null> {
  const tenant = await getTenant();
  if (!tenant || !/^[0-9a-f-]{36}$/i.test(id)) return null;
  try {
    const { data } = await publicClient().from('apartments').select('*').eq('id', id).eq('tenant_id', tenant.id).neq('status', 'draft').maybeSingle();
    return (data as Apartment | null) ?? null;
  } catch { return null; }
}

export async function getBlocked(kind: 'vehicle' | 'apartment', id: string): Promise<BlockedRange[]> {
  try {
    const { data } = await publicClient().rpc('get_blocked_dates', { p_kind: kind, p_id: id });
    return (data as BlockedRange[]) ?? [];
  } catch { return []; }
}
