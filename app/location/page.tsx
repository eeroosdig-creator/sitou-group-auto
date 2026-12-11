import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTenant, getVehicles } from '@/lib/data';
import { Empty, VehicleCard } from '@/components/Cards';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Location de véhicules', description: 'Louez un véhicule avec ou sans chauffeur. Prix par jour affichés en toute transparence.' };
const CATS = ['SUV', 'Berline', 'Pick-up', 'Luxe', 'Citadine', 'Minibus', 'Utilitaire'];

export default async function Rent({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const tenant = await getTenant();
  if (!tenant || !tenant.modules.includes('rent')) notFound();
  const vehicles = await getVehicles('rent', { category: sp.category, transmission: sp.transmission, maxPrice: sp.max ? Number(sp.max) || undefined : undefined, q: sp.q });
  const filtered = !!(sp.category || sp.transmission || sp.max || sp.q);
  return (
    <div className="wrap py-12">
      <h1 className="text-4xl font-bold md:text-5xl">Location de véhicules</h1>
      <p className="mt-3 max-w-xl text-muted">Choisissez le véhicule exact, pas une catégorie « ou similaire ». Réservation en quelques minutes, confirmation par nos soins.</p>
      <form className="mt-8 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-5" method="get">
        <div><label className="label" htmlFor="q">Recherche</label><input id="q" name="q" defaultValue={sp.q} className="input" placeholder="Prado, Hilux…" /></div>
        <div><label className="label" htmlFor="category">Catégorie</label><select id="category" name="category" defaultValue={sp.category ?? ''} className="input"><option value="">Toutes</option>{CATS.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="transmission">Boîte</label><select id="transmission" name="transmission" defaultValue={sp.transmission ?? ''} className="input"><option value="">Toutes</option><option>Automatique</option><option>Manuelle</option></select></div>
        <div><label className="label" htmlFor="max">Prix max par jour</label><input id="max" name="max" inputMode="numeric" defaultValue={sp.max} className="input" placeholder="50000" /></div>
        <div className="flex items-end gap-2"><button className="btn btn-primary flex-1">Filtrer</button>{filtered && <a href="/location" className="btn btn-ghost">Effacer</a>}</div>
      </form>
      <div className="mt-10">
        {vehicles.length ? <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{vehicles.map((v) => <VehicleCard key={v.id} v={v} currency={tenant.currency} href={`/location/${v.id}`} />)}</div>
          : <Empty title={filtered ? 'Aucun véhicule ne correspond' : 'La flotte arrive bientôt'} text={filtered ? 'Élargissez vos critères ou contactez-nous pour une demande précise.' : 'Écrivez-nous sur WhatsApp pour connaître les véhicules disponibles.'} />}
      </div>
    </div>
  );
}
