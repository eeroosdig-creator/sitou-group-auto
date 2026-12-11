'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ImageUploader } from '@/components/admin/ImageUploader';
import { VEHICLE_STATUS } from '@/lib/format';
import type { Owner, Vehicle } from '@/lib/types';

const num = (s: string) => (s.trim() === '' ? null : Number(s));

export function VehicleForm({ tenantId, vehicle, owners = [] }: { tenantId: string; vehicle?: Vehicle; owners?: Owner[] }) {
  const router = useRouter();
  const [f, setF] = useState({
    listing_type: vehicle?.listing_type ?? 'rent', name: vehicle?.name ?? '', brand: vehicle?.brand ?? '', model: vehicle?.model ?? '',
    category: vehicle?.category ?? 'SUV', type: vehicle?.type ?? 'Sans chauffeur',
    price: vehicle?.price?.toString() ?? '', sale_price: vehicle?.sale_price?.toString() ?? '', deposit: vehicle?.deposit?.toString() ?? '',
    transmission: vehicle?.transmission ?? 'Automatique', fuel: vehicle?.fuel ?? 'Essence',
    seats: vehicle?.seats?.toString() ?? '5', year: vehicle?.year?.toString() ?? '', mileage: vehicle?.mileage?.toString() ?? '',
    status: vehicle?.status ?? 'available', badge: vehicle?.badge ?? '', description: vehicle?.description ?? '',
    features: (vehicle?.features ?? []).join(', '), is_featured: vehicle?.is_featured ?? false,
  });
  const [images, setImages] = useState<string[]>(vehicle ? (vehicle.gallery.length ? vehicle.gallery : vehicle.image_url ? [vehicle.image_url] : []) : []);
  const [ownerId, setOwnerId] = useState(vehicle?.owner_id ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (!f.name.trim()) return setError('Le nom est obligatoire.');
    if (f.listing_type === 'rent' && !f.price) return setError('Indiquez le prix par jour.');
    if (f.listing_type === 'sale' && !f.sale_price) return setError('Indiquez le prix de vente.');
    setBusy(true);
    const row = {
      tenant_id: tenantId, listing_type: f.listing_type, name: f.name.trim(), brand: f.brand.trim() || null, model: f.model.trim() || null,
      category: f.category, type: f.type.trim() || '—', price: num(f.price), sale_price: num(f.sale_price), deposit: num(f.deposit),
      transmission: f.transmission, fuel: f.fuel, seats: num(f.seats), year: num(f.year), mileage: num(f.mileage),
      status: f.status, badge: f.badge.trim() || null, description: f.description.trim() || null,
      features: f.features.split(',').map((x) => x.trim()).filter(Boolean), is_featured: f.is_featured,
      image_url: images[0] ?? null, gallery: images, owner_id: ownerId || null,
    };
    const sb = createClient();
    const { error: err } = vehicle ? await sb.from('vehicles').update(row).eq('id', vehicle.id) : await sb.from('vehicles').insert(row);
    setBusy(false);
    if (err) return setError('Enregistrement refusé : ' + err.message);
    router.push('/admin/vehicles'); router.refresh();
  }

  const isRent = f.listing_type === 'rent';
  return (
    <form onSubmit={save} className="max-w-3xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <div><label className="label" htmlFor="lt">Type d’annonce</label><select id="lt" value={f.listing_type} onChange={set('listing_type')} className="input"><option value="rent">Location</option><option value="sale">Vente</option><option value="order">Sur commande</option></select></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="name">Nom affiché</label><input id="name" value={f.name} onChange={set('name')} className="input" placeholder="Toyota Land Cruiser Prado 2023" required /></div>
        <div><label className="label" htmlFor="brand">Marque</label><input id="brand" value={f.brand} onChange={set('brand')} className="input" /></div>
        <div><label className="label" htmlFor="model">Modèle</label><input id="model" value={f.model} onChange={set('model')} className="input" /></div>
        <div><label className="label" htmlFor="cat">Catégorie</label><select id="cat" value={f.category} onChange={set('category')} className="input">{['SUV', 'Berline', 'Pick-up', 'Luxe', 'Citadine', 'Minibus', 'Utilitaire'].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="type">{isRent ? 'Service' : 'État'}</label><input id="type" value={f.type} onChange={set('type')} className="input" placeholder={isRent ? 'Avec / sans chauffeur' : 'Neuf, occasion'} /></div>
        {isRent && <div><label className="label" htmlFor="price">Prix par jour (FCFA)</label><input id="price" inputMode="numeric" value={f.price} onChange={set('price')} className="input" /></div>}
        {!isRent && <div><label className="label" htmlFor="sp">{f.listing_type === 'sale' ? 'Prix de vente (FCFA)' : 'Prix indicatif (FCFA)'}</label><input id="sp" inputMode="numeric" value={f.sale_price} onChange={set('sale_price')} className="input" /></div>}
        {isRent && <div><label className="label" htmlFor="dep">Caution (FCFA)</label><input id="dep" inputMode="numeric" value={f.deposit} onChange={set('deposit')} className="input" /></div>}
        <div><label className="label" htmlFor="tr">Boîte</label><select id="tr" value={f.transmission} onChange={set('transmission')} className="input"><option>Automatique</option><option>Manuelle</option></select></div>
        <div><label className="label" htmlFor="fuel">Carburant</label><select id="fuel" value={f.fuel} onChange={set('fuel')} className="input"><option>Essence</option><option>Diesel</option><option>Hybride</option><option>Électrique</option></select></div>
        <div><label className="label" htmlFor="seats">Places</label><input id="seats" inputMode="numeric" value={f.seats} onChange={set('seats')} className="input" /></div>
        <div><label className="label" htmlFor="year">Année</label><input id="year" inputMode="numeric" value={f.year} onChange={set('year')} className="input" /></div>
        {!isRent && <div><label className="label" htmlFor="km">Kilométrage</label><input id="km" inputMode="numeric" value={f.mileage} onChange={set('mileage')} className="input" /></div>}
        <div><label className="label" htmlFor="st">Statut</label><select id="st" value={f.status} onChange={set('status')} className="input">{Object.entries(VEHICLE_STATUS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="badge">Badge</label><input id="badge" value={f.badge} onChange={set('badge')} className="input" placeholder="Nouveau, Populaire" /></div>
      </div>
      <div><label className="label" htmlFor="feat">Équipements (séparés par des virgules)</label><input id="feat" value={f.features} onChange={set('features')} className="input" placeholder="Climatisation, Bluetooth, Caméra de recul" /></div>
      <div><label className="label" htmlFor="desc">Description</label><textarea id="desc" rows={4} value={f.description} onChange={set('description')} className="input" /></div>
      <div><span className="label">Photos (la première est la photo principale)</span><ImageUploader tenantId={tenantId} value={images} onChange={setImages} /></div>
      <div className="sm:w-1/2"><label className="label" htmlFor="own">Propriétaire (interne, non visible sur le site)</label><select id="own" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className="input"><option value="">Aucun</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.is_featured} onChange={set('is_featured')} /> Mettre en avant sur l’accueil</label>
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
      <div className="flex gap-3"><button className="btn btn-primary" disabled={busy}>{busy ? 'Enregistrement…' : 'Enregistrer'}</button><a href="/admin/vehicles" className="btn btn-ghost">Annuler</a></div>
    </form>
  );
}
