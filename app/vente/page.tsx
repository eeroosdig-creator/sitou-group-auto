import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTenant, getVehicles } from '@/lib/data';
import { Empty, VehicleCard } from '@/components/Cards';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Voitures à vendre', description: 'Véhicules neufs et d’occasion à vendre, prix affichés.' };

export default async function Sale({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const tenant = await getTenant();
  if (!tenant || !tenant.modules.includes('sale')) notFound();
  const vehicles = await getVehicles('sale', { category: sp.category, maxPrice: sp.max ? Number(sp.max) || undefined : undefined, q: sp.q });
  return (
    <div className="wrap py-12">
      <h1 className="text-4xl font-bold md:text-5xl">Voitures à vendre</h1>
      <p className="mt-3 max-w-xl text-muted">Chaque annonce indique l’année, le kilométrage et l’état. Visite et essai sur rendez-vous.</p>
      <form className="mt-8 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-4" method="get">
        <div><label className="label" htmlFor="q">Recherche</label><input id="q" name="q" defaultValue={sp.q} className="input" /></div>
        <div><label className="label" htmlFor="category">Catégorie</label><select id="category" name="category" defaultValue={sp.category ?? ''} className="input"><option value="">Toutes</option>{['SUV', 'Berline', 'Pick-up', 'Luxe', 'Citadine', 'Minibus', 'Utilitaire'].map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="max">Prix max (FCFA)</label><input id="max" name="max" inputMode="numeric" defaultValue={sp.max} className="input" /></div>
        <div className="flex items-end"><button className="btn btn-primary w-full">Filtrer</button></div>
      </form>
      <div className="mt-10">
        {vehicles.length ? <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{vehicles.map((v) => <VehicleCard key={v.id} v={v} currency={tenant.currency} href={`/vente/${v.id}`} />)}</div>
          : <Empty title="Aucune annonce pour le moment" text="Dites-nous ce que vous cherchez : nous le trouvons ou nous l’importons." />}
      </div>
    </div>
  );
}
