import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const { supabase, tenant } = await requireAdmin();
  if (!tenant) return null;
  const count = async (table: string, filter?: [string, string]) => {
    let q = supabase.from(table).select('id', { count: 'exact', head: true }).eq('tenant_id', tenant.id);
    if (filter) q = q.eq(filter[0], filter[1]);
    return (await q).count ?? 0;
  };
  const [vehicles, apartments, pending, leads] = await Promise.all([count('vehicles'), count('apartments'), count('bookings', ['status', 'pending']), count('leads', ['status', 'new'])]);
  const cards = [
    { n: pending, t: 'Réservations à traiter', h: '/admin/bookings' },
    { n: leads, t: 'Nouvelles demandes', h: '/admin/leads' },
    { n: vehicles, t: 'Véhicules en ligne', h: '/admin/vehicles' },
    { n: apartments, t: 'Annonces immobilières en ligne', h: '/admin/apartments' },
  ];
  return (
    <div>
      <h1 className="text-3xl font-bold">Tableau de bord</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.h} href={c.h} className="rounded-2xl border border-line bg-white p-6 hover:border-ink">
            <p className="font-display text-4xl font-bold">{c.n}</p><p className="mt-1 text-sm text-muted">{c.t}</p>
          </Link>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/admin/vehicles/new" className="btn btn-primary">Ajouter un véhicule</Link>
        <Link href="/admin/apartments/new" className="btn btn-ghost">Ajouter une annonce immobilière</Link>
      </div>
    </div>
  );
}
