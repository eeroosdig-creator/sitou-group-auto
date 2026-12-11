'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { LISTING_LABEL, PROPERTY_LABEL, PROPERTY_STATUS } from '@/lib/format';
import type { Owner, Apartment } from '@/lib/types';

const num = (s: string) => (s.trim() === '' ? null : Number(s));

export function ApartmentForm({ tenantId, apartment, defaultCity, owners = [] }: { tenantId: string; apartment?: Apartment; defaultCity?: string | null; owners?: Owner[] }) {
  const router = useRouter();
  const [f, setF] = useState({
    listing_type: apartment?.listing_type ?? 'furnished_rent', property_type: apartment?.property_type ?? 'appartement',
    price_sale: apartment?.price_sale?.toString() ?? '', surface_m2: apartment?.surface_m2?.toString() ?? '',
    title: apartment?.title ?? '', description: apartment?.description ?? '', city: apartment?.city ?? defaultCity ?? '', district: apartment?.district ?? '',
    bedrooms: String(apartment?.bedrooms ?? 1), bathrooms: String(apartment?.bathrooms ?? 1), capacity: String(apartment?.capacity ?? 2),
    price_night: apartment?.price_night?.toString() ?? '', price_month: apartment?.price_month?.toString() ?? '', deposit: apartment?.deposit?.toString() ?? '',
    amenities: (apartment?.amenities ?? ['Wi-Fi', 'Climatisation', 'Cuisine équipée', 'Linge de maison']).join(', '),
    video_url: apartment?.video_url ?? '', status: apartment?.status ?? 'available', verified: apartment?.verified ?? false, is_featured: apartment?.is_featured ?? false,
  });
  const [images, setImages] = useState<string[]>(apartment ? (apartment.gallery.length ? apartment.gallery : apartment.image_url ? [apartment.image_url] : []) : []);
  const [ownerId, setOwnerId] = useState(apartment?.owner_id ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (!f.title.trim()) return setError('Le titre est obligatoire.');
    if (f.listing_type === 'furnished_rent' && !f.price_night && !f.price_month) return setError('Indiquez un prix par nuit ou par mois.');
    if (f.listing_type === 'rent' && !f.price_month) return setError('Indiquez le loyer mensuel.');
    if (f.listing_type === 'sale' && !f.price_sale) return setError('Indiquez le prix de vente.');
    setBusy(true);
    const row = {
      tenant_id: tenantId, listing_type: f.listing_type, property_type: f.property_type, price_sale: f.listing_type === 'sale' ? num(f.price_sale) : null, surface_m2: num(f.surface_m2),
      title: f.title.trim(), description: f.description.trim() || null, city: f.city.trim() || null, district: f.district.trim() || null,
      bedrooms: Number(f.bedrooms) || 0, bathrooms: Number(f.bathrooms) || 0, capacity: f.listing_type === 'furnished_rent' ? Number(f.capacity) || 1 : 1,
      price_night: f.listing_type === 'furnished_rent' ? num(f.price_night) : null, price_month: f.listing_type === 'sale' ? null : num(f.price_month), deposit: f.listing_type === 'sale' ? null : num(f.deposit),
      amenities: f.amenities.split(',').map((x) => x.trim()).filter(Boolean), video_url: f.video_url.trim() || null,
      status: f.status, verified: f.verified, is_featured: f.is_featured, image_url: images[0] ?? null, gallery: images, owner_id: ownerId || null,
    };
    const sb = createClient();
    const { error: err } = apartment ? await sb.from('apartments').update(row).eq('id', apartment.id) : await sb.from('apartments').insert(row);
    setBusy(false);
    if (err) return setError('Enregistrement refusé : ' + err.message);
    router.push('/admin/apartments'); router.refresh();
  }

  return (
    <form onSubmit={save} className="max-w-3xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="lt">Type d’annonce</label><select id="lt" value={f.listing_type} onChange={set('listing_type')} className="input">{Object.entries(LISTING_LABEL).map(([k, l]) => <option key={k} value={k}>{k === 'furnished_rent' ? 'Location meublée (nuit / mois)' : k === 'rent' ? 'Location (loyer mensuel)' : 'Vente'}</option>)}</select></div>
        <div><label className="label" htmlFor="pt">Type de bien</label><select id="pt" value={f.property_type} onChange={set('property_type')} className="input">{Object.entries(PROPERTY_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="st">Statut</label><select id="st" value={f.status} onChange={set('status')} className="input">{Object.entries(PROPERTY_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div className="sm:col-span-3"><label className="label" htmlFor="title">Titre</label><input id="title" value={f.title} onChange={set('title')} className="input" placeholder="Villa 4 chambres avec jardin, Agoè" required /></div>
        <div><label className="label" htmlFor="city">Ville</label><input id="city" value={f.city} onChange={set('city')} className="input" /></div>
        <div><label className="label" htmlFor="district">Quartier</label><input id="district" value={f.district} onChange={set('district')} className="input" /></div>
        <div><label className="label" htmlFor="surf">Surface (m²)</label><input id="surf" inputMode="numeric" value={f.surface_m2} onChange={set('surface_m2')} className="input" /></div>
        <div><label className="label" htmlFor="bed">Chambres</label><input id="bed" inputMode="numeric" value={f.bedrooms} onChange={set('bedrooms')} className="input" /></div>
        <div><label className="label" htmlFor="bath">Salles de bain</label><input id="bath" inputMode="numeric" value={f.bathrooms} onChange={set('bathrooms')} className="input" /></div>
        {f.listing_type === 'furnished_rent' && <div><label className="label" htmlFor="cap">Capacité (personnes)</label><input id="cap" inputMode="numeric" value={f.capacity} onChange={set('capacity')} className="input" /></div>}
        {f.listing_type === 'furnished_rent' && <div><label className="label" htmlFor="pn">Prix par nuit (FCFA)</label><input id="pn" inputMode="numeric" value={f.price_night} onChange={set('price_night')} className="input" /></div>}
        {f.listing_type !== 'sale' && <div><label className="label" htmlFor="pm">Loyer par mois (FCFA)</label><input id="pm" inputMode="numeric" value={f.price_month} onChange={set('price_month')} className="input" /></div>}
        {f.listing_type === 'sale' && <div><label className="label" htmlFor="ps">Prix de vente (FCFA)</label><input id="ps" inputMode="numeric" value={f.price_sale} onChange={set('price_sale')} className="input" /></div>}
        {f.listing_type !== 'sale' && <div><label className="label" htmlFor="dep">Caution (FCFA)</label><input id="dep" inputMode="numeric" value={f.deposit} onChange={set('deposit')} className="input" /></div>}
      </div>
      <div><label className="label" htmlFor="am">Équipements et atouts (séparés par des virgules)</label><input id="am" value={f.amenities} onChange={set('amenities')} className="input" /></div>
      <div><label className="label" htmlFor="desc">Description</label><textarea id="desc" rows={4} value={f.description} onChange={set('description')} className="input" /></div>
      <div><label className="label" htmlFor="vid">Lien vidéo de visite (facultatif)</label><input id="vid" type="url" value={f.video_url} onChange={set('video_url')} className="input" /></div>
      <div><span className="label">Photos (la première est la photo principale)</span><ImageUploader tenantId={tenantId} value={images} onChange={setImages} /></div>
      <div className="sm:w-1/2"><label className="label" htmlFor="own">Propriétaire / bailleur (interne, non visible sur le site)</label><select id="own" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className="input"><option value="">Aucun</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></div>
      <div className="flex flex-wrap gap-6 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.verified} onChange={set('verified')} /> Visité et vérifié par notre équipe</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.is_featured} onChange={set('is_featured')} /> Mettre en avant sur l’accueil</label>
      </div>
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
      <div className="flex gap-3"><button className="btn btn-primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button><a href="/admin/apartments" className="btn btn-ghost">Annuler</a></div>
    </form>
  );
}
