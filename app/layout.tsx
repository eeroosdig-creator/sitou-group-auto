import type { Metadata } from 'next';
import './globals.css';
import { getTenant } from '@/lib/data';
import { hexToRgb } from '@/lib/format';
import { SITE_URL } from '@/lib/env';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';

export const dynamic = 'force-dynamic';


export async function generateMetadata(): Promise<Metadata> {
  const t = await getTenant();
  const name = t?.name ?? 'Location et vente de véhicules';
  const desc = t ? `${name} à ${t.city ?? ''} : location, vente et commande de véhicules, appartements meublés.` : 'Location et vente de véhicules.';
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${name}${t?.city ? ' — ' + t.city : ''}`, template: `%s | ${name}` },
    description: desc,
    openGraph: { title: name, description: desc, type: 'website', locale: 'fr_FR' },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const tenant = await getTenant();
  const ld = tenant && {
    '@context': 'https://schema.org',
    '@type': 'AutoRental',
    name: tenant.name,
    url: SITE_URL,
    telephone: tenant.phone ?? undefined,
    email: tenant.email ?? undefined,
    address: { '@type': 'PostalAddress', streetAddress: tenant.address ?? undefined, addressLocality: tenant.city ?? undefined, addressCountry: tenant.country ?? undefined },
    openingHours: tenant.opening_hours ?? undefined,
    hasMap: tenant.maps_url ?? undefined,
    sameAs: [tenant.facebook_url, tenant.instagram_url].filter(Boolean),
  };
  return (
    <html lang="fr" style={{ ['--accent' as string]: hexToRgb(tenant?.primary_color ?? '#1B4FE0') }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600&display=swap" rel="stylesheet" />
        {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      </head>
      <body>
        <Header tenant={tenant} />
        <main>{children}</main>
        <Footer tenant={tenant} />
      </body>
    </html>
  );
}
