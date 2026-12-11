import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTenant } from '@/lib/data';
import { LeadForm } from '@/components/LeadForm';

export const revalidate = 300;
export const metadata: Metadata = { title: 'Propriétaires et bailleurs : confiez-nous votre bien', description: 'Mettez votre logement, terrain ou véhicule en location ou en vente. Nous gérons les annonces, les visites et les demandes.' };

const BENEFITS = [
  ['Votre bien en ligne', 'Annonce avec photos, description et prix, visible sur le site.'],
  ['Visites et demandes gérées', 'Nous recevons les demandes, qualifions les contacts et organisons les visites.'],
  ['Réservations suivies', 'Pour les meublés et les véhicules, un calendrier évite les chevauchements.'],
  ['Vous restez informé', 'Nous vous tenons au courant des demandes et des réservations.'],
];

export default async function Owners() {
  const t = await getTenant();
  if (!t || !(t.modules.includes('apartments') || t.modules.includes('rent'))) notFound();
  return (
    <div className="wrap py-12">
      <h1 className="max-w-3xl text-4xl font-bold md:text-5xl">Propriétaires et bailleurs : confiez-nous votre bien</h1>
      <p className="mt-3 max-w-xl text-muted">Logement, maison, terrain, bureau ou véhicule : nous le mettons en location ou en vente et nous gérons les demandes pour vous.</p>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_420px]">
        <ul className="space-y-6">
          {BENEFITS.map(([h, d]) => <li key={h} className="border-l-2 border-accent pl-5"><h2 className="text-xl font-semibold">{h}</h2><p className="text-sm text-muted">{d}</p></li>)}
          <li className="text-sm text-muted">Les conditions et la commission sont convenues ensemble avant la mise en ligne.</li>
        </ul>
        <div><h2 className="mb-3 text-xl font-bold">Présenter mon bien</h2><LeadForm tenantId={t.id} kind="owner" showOwnerFields subject="Propriétaire : mise en location ou vente" whatsapp={t.whatsapp} submitLabel="Envoyer ma demande" /></div>
      </div>
    </div>
  );
}
