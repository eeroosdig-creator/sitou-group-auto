import Link from 'next/link';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/admin';
import { LogoutButton } from '@/components/admin/Controls';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Gestion', robots: { index: false, follow: false } };

const LINKS = [
  ['/admin', 'Tableau de bord'], ['/admin/vehicles', 'Véhicules'], ['/admin/apartments', 'Immobilier'],
  ['/admin/owners', 'Propriétaires'], ['/admin/bookings', 'Réservations'], ['/admin/leads', 'Demandes'], ['/admin/settings', 'Réglages'],
];

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { tenant, role, email } = await requireAdmin();
  if (!tenant) {
    return (
      <div className="wrap py-20">
        <h1 className="text-3xl font-bold">Accès non autorisé</h1>
        <p className="mt-2 max-w-md text-muted">Le compte {email} n’est rattaché à aucun client de ce site. Demandez au propriétaire de vous ajouter.</p>
        <div className="mt-6"><LogoutButton /></div>
      </div>
    );
  }
  return (
    <div className="wrap py-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-4">
        <div><p className="font-display text-xl font-bold">{tenant.name}</p><p className="text-xs text-muted">{email}, {role === 'owner' ? 'propriétaire' : 'agent'}</p></div>
        <div className="flex gap-2"><Link href="/" className="btn btn-ghost" target="_blank">Voir le site</Link><LogoutButton /></div>
      </div>
      <div className="grid gap-8 md:grid-cols-[200px_1fr]">
        <nav aria-label="Gestion" className="flex gap-4 overflow-x-auto md:flex-col md:gap-1">
          {LINKS.map(([h, l]) => <Link key={h} href={h} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-white hover:text-ink">{l}</Link>)}
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
