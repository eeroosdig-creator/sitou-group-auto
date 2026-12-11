import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTenant } from '@/lib/data';
import { LeadForm } from '@/components/LeadForm';
import { waLink } from '@/lib/format';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Contact', description: 'Contactez-nous pour un devis, une réservation ou une question.' };

export default async function Contact() {
  const t = await getTenant();
  if (!t) notFound();
  return (
    <div className="wrap grid gap-12 py-12 lg:grid-cols-2">
      <div>
        <h1 className="text-4xl font-bold md:text-5xl">Parlons de votre besoin</h1>
        <p className="mt-3 max-w-md text-muted">WhatsApp est le plus rapide. Le formulaire fonctionne aussi : nous répondons sous 24 heures.</p>
        <a className="btn btn-primary mt-6" target="_blank" rel="noopener" href={waLink(t.whatsapp, `Bonjour ${t.name}, j’aimerais des informations.`)}>Écrire sur WhatsApp</a>
        <div className="mt-8 space-y-1 text-sm text-muted">
          {t.city && <p>{t.city}{t.country ? `, ${t.country}` : ''}</p>}
          {t.phone && <p><a href={`tel:${t.phone}`}>{t.phone}</a></p>}
          {t.email && <p><a href={`mailto:${t.email}`}>{t.email}</a></p>}
        </div>
      </div>
      <LeadForm tenantId={t.id} kind="contact" whatsapp={t.whatsapp} submitLabel="Envoyer le message" />
    </div>
  );
}
