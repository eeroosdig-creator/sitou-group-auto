import Link from 'next/link';
import { getApartments, getTenant, getVehicles } from '@/lib/data';
import { ApartmentCard, VehicleCard } from '@/components/Cards';

export const revalidate = 60;

const ENTRIES = [
  { module: 'rent', href: '/location', title: 'Louer un véhicule', text: 'Avec ou sans chauffeur, à la journée ou au mois' },
  { module: 'sale', href: '/vente', title: 'Acheter un véhicule', text: 'Neufs et occasions contrôlés, garantie annoncée' },
  { module: 'order', href: '/commande', title: 'Commander sur mesure', text: 'Nous importons le modèle que vous choisissez' },
  { module: 'apartments', href: '/immobilier', title: 'Immobilier', text: 'Meublés, logements à louer, maisons et terrains à vendre' },
];

export default async function Home() {
  const tenant = await getTenant();
  if (!tenant) return <div className="wrap py-24"><h1 className="text-3xl font-bold">Site en cours de configuration</h1><p className="mt-2 text-muted">Revenez dans quelques instants.</p></div>;
  const [rent, apts] = await Promise.all([
    tenant.modules.includes('rent') ? getVehicles('rent', {}, 6) : Promise.resolve([]),
    tenant.modules.includes('apartments') ? getApartments({ limit: 3 }) : Promise.resolve([]),
  ]);
  const entries = ENTRIES.filter((e) => tenant.modules.includes(e.module));
  return (
    <>
      <section className="wrap pb-10 pt-14 md:pt-24">
        <h1 className="max-w-3xl text-5xl font-bold leading-[1.02] md:text-7xl">{tenant.tagline ?? tenant.name}</h1>
        <p className="mt-6 max-w-xl text-lg text-muted">Location, vente et import de véhicules{tenant.modules.includes('apartments') ? ', immobilier et meublés' : ''} à {tenant.city ?? 'votre service'}. Réponse rapide sur WhatsApp.</p>
        <ul className="mt-12 border-t border-ink/15">
          {entries.map((e) => (
            <li key={e.href} className="border-b border-ink/15">
              <Link href={e.href} className="group flex flex-col gap-1 py-5 md:flex-row md:items-baseline md:justify-between">
                <span className="font-display text-3xl font-semibold group-hover:text-accent">{e.title}</span>
                <span className="text-muted">{e.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {rent.length > 0 && (
        <section className="wrap mt-16">
          <div className="mb-6 flex items-end justify-between"><h2 className="text-3xl font-bold">Disponibles à la location</h2><Link href="/location" className="text-sm font-semibold text-accent">Toute la flotte</Link></div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{rent.map((v) => <VehicleCard key={v.id} v={v} currency={tenant.currency} href={`/location/${v.id}`} />)}</div>
        </section>
      )}
      {apts.length > 0 && (
        <section className="wrap mt-20">
          <div className="mb-6 flex items-end justify-between"><h2 className="text-3xl font-bold">Immobilier</h2><Link href="/immobilier" className="text-sm font-semibold text-accent">Toutes les annonces</Link></div>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{apts.map((a) => <ApartmentCard key={a.id} a={a} currency={tenant.currency} />)}</div>
        </section>
      )}
    </>
  );
}
