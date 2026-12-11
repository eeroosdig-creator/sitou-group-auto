import Link from 'next/link';
import type { Tenant } from '@/lib/types';
import { waLink } from '@/lib/format';

export const NAV = [
  { module: 'rent', href: '/location', label: 'Louer' },
  { module: 'sale', href: '/vente', label: 'Acheter' },
  { module: 'order', href: '/commande', label: 'Commander' },
  { module: 'apartments', href: '/immobilier', label: 'Immobilier' },
];

export function Header({ tenant }: { tenant: Tenant | null }) {
  const items = NAV.filter((n) => !tenant || tenant.modules.includes(n.module));
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link href="/" className="font-display text-lg font-bold tracking-tight">{tenant?.name ?? 'Accueil'}</Link>
        <nav aria-label="Navigation principale" className="hidden items-center gap-6 text-sm font-medium md:flex">
          {items.map((n) => <Link key={n.href} href={n.href} className="text-muted hover:text-ink">{n.label}</Link>)}
          <Link href="/contact" className="text-muted hover:text-ink">Contact</Link>
        </nav>
        <a href={waLink(tenant?.whatsapp, `Bonjour ${tenant?.name ?? ''}, j’aimerais des informations.`)} target="_blank" rel="noopener" className="btn btn-primary">WhatsApp</a>
      </div>
      <nav aria-label="Navigation mobile" className="wrap flex gap-5 overflow-x-auto pb-3 text-sm font-medium md:hidden">
        {items.map((n) => <Link key={n.href} href={n.href} className="whitespace-nowrap text-muted">{n.label}</Link>)}
        <Link href="/contact" className="whitespace-nowrap text-muted">Contact</Link>
      </nav>
    </header>
  );
}
