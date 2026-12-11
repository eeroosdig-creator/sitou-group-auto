import type { MetadataRoute } from 'next';
import { getApartments, getTenant, getVehicles } from '@/lib/data';
import { SITE_URL } from '@/lib/env';
import { seoSlugs } from '@/lib/seo';

export const revalidate = 3600;
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const t = await getTenant();
  const base = ['', '/location', '/vente', '/commande', '/immobilier', '/contact', '/proprietaires'].map((p) => ({ url: SITE_URL + p, changeFrequency: 'weekly' as const }));
  if (!t) return base;
  const [rent, sale, order, apts] = await Promise.all([getVehicles('rent'), getVehicles('sale'), getVehicles('order'), getApartments()]);
  return [
    ...base,
    ...seoSlugs(t).map(({ slug }) => ({ url: `${SITE_URL}/${slug}`, changeFrequency: 'weekly' as const })),
    ...rent.map((v) => ({ url: `${SITE_URL}/location/${v.id}` })),
    ...[...sale, ...order].map((v) => ({ url: `${SITE_URL}/vente/${v.id}` })),
    ...apts.map((a) => ({ url: `${SITE_URL}/immobilier/${a.id}` })),
  ];
}
