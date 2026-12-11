import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApartments, getTenant } from '@/lib/data';
import { ApartmentCard, Empty } from '@/components/Cards';
import { PROPERTY_LABEL } from '@/lib/format';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Immobilier : meublés, location et vente', description: 'Appartements meublés, logements à louer, maisons, villas et terrains à vendre.' };

const TABS: [string, string, 'furnished_rent' | 'rent' | 'sale' | undefined][] = [
  ['', 'Tout', undefined], ['meuble', 'Meublés', 'furnished_rent'], ['louer', 'À louer', 'rent'], ['vendre', 'À vendre', 'sale'],
];

export default async function Realestate({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const tenant = await getTenant();
  if (!tenant || !tenant.modules.includes('apartments')) notFound();
  const tab = TABS.find(([k]) => k === (sp.type ?? '')) ?? TABS[0];
  const list = await getApartments({ listing: tab[2], property: sp.property || undefined, place: sp.place || undefined, max: sp.max ? Number(sp.max) || undefined : undefined });
  const filtered = !!(sp.property || sp.place || sp.max);
  const maxLabel = tab[2] === 'sale' ? 'Prix max (FCFA)' : tab[2] === 'rent' ? 'Loyer max par mois' : 'Prix max par nuit';
  return (
    <div className="wrap py-12">
      <h1 className="text-4xl font-bold md:text-5xl">Immobilier</h1>
      <p className="mt-3 max-w-xl text-muted">Appartements meublés prêts à vivre, logements à louer, maisons, villas, bureaux et terrains à vendre.</p>

      <nav aria-label="Type d’annonce" className="mt-8 flex flex-wrap gap-2">
        {TABS.map(([k, l]) => (
          <Link key={k} href={k ? `/immobilier?type=${k}` : '/immobilier'} aria-current={tab[0] === k ? 'page' : undefined}
            className={`rounded-full border px-4 py-2 text-sm font-semibold ${tab[0] === k ? 'border-accent bg-accent text-white' : 'border-line bg-white hover:border-ink'}`}>{l}</Link>
        ))}
      </nav>

      <form method="get" className="mt-4 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
        {tab[0] && <input type="hidden" name="type" value={tab[0]} />}
        <div><label className="label" htmlFor="property">Type de bien</label><select id="property" name="property" defaultValue={sp.property ?? ''} className="input"><option value="">Tous</option>{Object.entries(PROPERTY_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
        <div><label className="label" htmlFor="place">Ville ou quartier</label><input id="place" name="place" defaultValue={sp.place} className="input" placeholder="Tokoin, Agoè…" /></div>
        {tab[2] ? <div><label className="label" htmlFor="max">{maxLabel}</label><input id="max" name="max" inputMode="numeric" defaultValue={sp.max} className="input" /></div> : <div />}
        <div className="flex items-end gap-2"><button className="btn btn-primary flex-1">Filtrer</button>{filtered && <Link href={tab[0] ? `/immobilier?type=${tab[0]}` : '/immobilier'} className="btn btn-ghost">Effacer</Link>}</div>
      </form>

      <div className="mt-10">
        {list.length ? <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{list.map((a) => <ApartmentCard key={a.id} a={a} currency={tenant.currency} />)}</div>
          : <Empty title={filtered ? 'Aucune annonce ne correspond' : 'Annonces bientôt disponibles'} text={filtered ? 'Élargissez vos critères ou dites-nous ce que vous cherchez : nous cherchons pour vous.' : 'Écrivez-nous sur WhatsApp pour connaître les biens disponibles.'} />}
      </div>
    </div>
  );
}
