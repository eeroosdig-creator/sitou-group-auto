import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getApartments, getTenant, getVehicles } from '@/lib/data';
import { resolveService, seoSlugs } from '@/lib/seo';
import { ApartmentCard, VehicleCard } from '@/components/Cards';
import { waLink } from '@/lib/format';
import { SITE_URL } from '@/lib/env';

export const revalidate = 300;
type P = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const tenant = await getTenant();
  const svc = tenant && resolveService((await params).slug, tenant);
  if (!tenant || !svc || !tenant.city) return {};
  return { title: svc.title(tenant.city), description: svc.description(tenant.city), alternates: { canonical: `/${(await params).slug}` } };
}

export default async function LocalPage({ params }: P) {
  const { slug } = await params;
  const tenant = await getTenant();
  const svc = tenant && resolveService(slug, tenant);
  if (!tenant || !svc || !tenant.city) notFound();
  const city = tenant.city;
  const vehicles = svc.vehicles ? await getVehicles(svc.vehicles, {}, 6) : [];
  const props = svc.listing ? await getApartments({ listing: svc.listing, property: svc.property, limit: 6 }) : [];
  const faq = svc.faq(city);
  const others = seoSlugs(tenant).filter((x) => x.slug !== slug);
  const ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Accueil', item: SITE_URL }, { '@type': 'ListItem', position: 2, name: svc.title(city), item: `${SITE_URL}/${slug}` }] },
  ];
  return (
    <div className="wrap py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <h1 className="max-w-3xl text-4xl font-bold md:text-5xl">{svc.h1(city)}</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">{svc.intro(city)}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={svc.listPath} className="btn btn-primary">{svc.cta}</Link>
        <a className="btn btn-ghost" target="_blank" rel="noopener" href={waLink(tenant.whatsapp, `Bonjour ${tenant.name}, je cherche : ${svc.title(city)}.`)}>Écrire sur WhatsApp</a>
      </div>

      {(vehicles.length > 0 || props.length > 0) && (
        <section className="mt-14">
          <h2 className="mb-6 text-2xl font-bold">Disponible maintenant</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((v) => <VehicleCard key={v.id} v={v} currency={tenant.currency} href={v.listing_type === 'rent' ? `/location/${v.id}` : `/vente/${v.id}`} />)}
            {props.map((a) => <ApartmentCard key={a.id} a={a} currency={tenant.currency} />)}
          </div>
        </section>
      )}

      <section className="mt-16 max-w-3xl">
        <h2 className="mb-4 text-2xl font-bold">Questions fréquentes</h2>
        <dl className="divide-y divide-line border-y border-line">
          {faq.map(([q, a]) => <div key={q} className="py-4"><dt className="font-semibold">{q}</dt><dd className="mt-1 text-muted">{a}</dd></div>)}
        </dl>
      </section>

      {others.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-3 text-xl font-bold">Autres services à {city}</h2>
          <ul className="flex flex-wrap gap-2">{others.map(({ s, slug: sl }) => <li key={sl}><Link href={`/${sl}`} className="pill hover:bg-ink/10">{s.title(city)}</Link></li>)}</ul>
        </section>
      )}
    </div>
  );
}
