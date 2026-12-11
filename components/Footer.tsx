import Link from 'next/link';
import type { Tenant } from '@/lib/types';
import { seoSlugs } from '@/lib/seo';

export function Footer({ tenant }: { tenant: Tenant | null }) {
  const links = tenant ? seoSlugs(tenant) : [];
  return (
    <footer className="mt-24 border-t border-line bg-white">
      <div className="wrap grid gap-8 py-12 md:grid-cols-4">
        <div>
          <p className="font-display text-lg font-bold">{tenant?.name}</p>
          <p className="mt-2 max-w-xs text-sm text-muted">{tenant?.tagline}</p>
        </div>
        <div className="text-sm text-muted">
          <p className="font-semibold text-ink">Contact</p>
          {(tenant?.address || tenant?.city) && <p className="mt-2">{[tenant?.address, tenant?.city, tenant?.country].filter(Boolean).join(', ')}</p>}
          {tenant?.opening_hours && <p>{tenant.opening_hours}</p>}
          {tenant?.phone && <p><a href={`tel:${tenant.phone}`} className="hover:text-ink">{tenant.phone}</a></p>}
          {tenant?.email && <p><a href={`mailto:${tenant.email}`} className="hover:text-ink">{tenant.email}</a></p>}
          <p className="mt-2 flex flex-wrap gap-x-4">
            {tenant?.maps_url && <a href={tenant.maps_url} target="_blank" rel="noopener" className="hover:text-ink">Itinéraire</a>}
            {tenant?.review_url && <a href={tenant.review_url} target="_blank" rel="noopener" className="hover:text-ink">Laisser un avis</a>}
            {tenant?.facebook_url && <a href={tenant.facebook_url} target="_blank" rel="noopener" className="hover:text-ink">Facebook</a>}
            {tenant?.instagram_url && <a href={tenant.instagram_url} target="_blank" rel="noopener" className="hover:text-ink">Instagram</a>}
          </p>
        </div>
        <div className="text-sm text-muted">
          <p className="font-semibold text-ink">Nos services</p>
          <ul className="mt-2 space-y-1">{links.map(({ s, slug }) => <li key={slug}><Link href={`/${slug}`} className="hover:text-ink">{s.title(tenant?.city ?? '')}</Link></li>)}</ul>
        </div>
        <div className="text-sm text-muted">
          <p className="font-semibold text-ink">Informations</p>
          <p className="mt-2"><Link href="/proprietaires" className="hover:text-ink">Propriétaires et bailleurs</Link></p>
          <p><Link href="/contact" className="hover:text-ink">Demander un devis</Link></p>
          <p><Link href="/admin" className="hover:text-ink">Espace gestion</Link></p>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-muted">© {new Date().getFullYear()} {tenant?.name}. Tous droits réservés.</p>
    </footer>
  );
}
