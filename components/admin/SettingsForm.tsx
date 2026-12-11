'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import type { Tenant } from '@/lib/types';

const MODULES: [string, string][] = [['rent', 'Location de véhicules'], ['sale', 'Vente de véhicules'], ['order', 'Commande / import'], ['apartments', 'Immobilier (meublés, location, vente)']];

export function SettingsForm({ tenant }: { tenant: Tenant }) {
  const router = useRouter();
  const [f, setF] = useState({ name: tenant.name, tagline: tenant.tagline ?? '', primary_color: tenant.primary_color, whatsapp: tenant.whatsapp ?? '', phone: tenant.phone ?? '', email: tenant.email ?? '', city: tenant.city ?? '', country: tenant.country ?? '', address: tenant.address ?? '', opening_hours: tenant.opening_hours ?? '', maps_url: tenant.maps_url ?? '', review_url: tenant.review_url ?? '', facebook_url: tenant.facebook_url ?? '', instagram_url: tenant.instagram_url ?? '' });
  const [modules, setModules] = useState<string[]>(tenant.modules);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value });

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!/^#[0-9a-f]{6}$/i.test(f.primary_color)) return setMsg({ ok: false, text: 'Couleur invalide (format #1B4FE0).' });
    const { error } = await createClient().from('tenants').update({
      name: f.name.trim(), tagline: f.tagline.trim() || null, primary_color: f.primary_color, whatsapp: f.whatsapp.replace(/\D/g, '') || null,
      phone: f.phone.trim() || null, email: f.email.trim() || null, city: f.city.trim() || null, country: f.country.trim() || null, modules,
      address: f.address.trim() || null, opening_hours: f.opening_hours.trim() || null, maps_url: f.maps_url.trim() || null,
      review_url: f.review_url.trim() || null, facebook_url: f.facebook_url.trim() || null, instagram_url: f.instagram_url.trim() || null,
    }).eq('id', tenant.id);
    if (error) return setMsg({ ok: false, text: 'Enregistrement refusé (réservé au propriétaire).' });
    setMsg({ ok: true, text: 'Réglages enregistrés. Le site se met à jour sous une minute.' });
    router.refresh();
  }

  return (
    <form onSubmit={save} className="max-w-2xl space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="n">Nom de la marque</label><input id="n" value={f.name} onChange={set('name')} className="input" required /></div>
        <div><label className="label" htmlFor="c">Couleur principale</label><div className="flex gap-2"><input type="color" aria-label="Choisir la couleur" value={f.primary_color} onChange={set('primary_color')} className="h-10 w-12 rounded-lg border border-line" /><input id="c" value={f.primary_color} onChange={set('primary_color')} className="input" /></div></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="t">Slogan</label><input id="t" value={f.tagline} onChange={set('tagline')} className="input" /></div>
        <div><label className="label" htmlFor="w">WhatsApp (avec indicatif)</label><input id="w" value={f.whatsapp} onChange={set('whatsapp')} className="input" placeholder="22892548434" /></div>
        <div><label className="label" htmlFor="p">Téléphone</label><input id="p" value={f.phone} onChange={set('phone')} className="input" /></div>
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" value={f.email} onChange={set('email')} className="input" /></div>
        <div><label className="label" htmlFor="ci">Ville</label><input id="ci" value={f.city} onChange={set('city')} className="input" /></div>
        <div><label className="label" htmlFor="co">Pays</label><input id="co" value={f.country} onChange={set('country')} className="input" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="ad">Adresse complète (identique à la fiche Google)</label><input id="ad" value={f.address} onChange={set('address')} className="input" placeholder="Rue, quartier, repère" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="oh">Horaires d’ouverture</label><input id="oh" value={f.opening_hours} onChange={set('opening_hours')} className="input" placeholder="Lun-Sam 8h-18h" /></div>
        <div><label className="label" htmlFor="mu">Lien Google Maps</label><input id="mu" type="url" value={f.maps_url} onChange={set('maps_url')} className="input" /></div>
        <div><label className="label" htmlFor="ru">Lien pour laisser un avis Google</label><input id="ru" type="url" value={f.review_url} onChange={set('review_url')} className="input" /></div>
        <div><label className="label" htmlFor="fb">Facebook</label><input id="fb" type="url" value={f.facebook_url} onChange={set('facebook_url')} className="input" /></div>
        <div><label className="label" htmlFor="ig">Instagram</label><input id="ig" type="url" value={f.instagram_url} onChange={set('instagram_url')} className="input" /></div>
      </div>
      <fieldset><legend className="label">Sections actives du site</legend>
        <div className="grid gap-2 sm:grid-cols-2">{MODULES.map(([k, l]) => (
          <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={modules.includes(k)} onChange={(e) => setModules(e.target.checked ? [...modules, k] : modules.filter((m) => m !== k))} /> {l}</label>
        ))}</div>
      </fieldset>
      {msg && <p role={msg.ok ? 'status' : 'alert'} className={`text-sm font-medium ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>}
      <button className="btn btn-primary">Enregistrer les réglages</button>
    </form>
  );
}
