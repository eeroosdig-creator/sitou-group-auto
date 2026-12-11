import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTenant, getVehicles } from '@/lib/data';
import { LeadForm } from '@/components/LeadForm';
import { VehicleCard } from '@/components/Cards';

export const revalidate = 60;
export const metadata: Metadata = { title: 'Commander un véhicule', description: 'Commandez le véhicule de votre choix : nous l’achetons, l’expédions et le dédouanons.' };

const STEPS = [
  ['Vous décrivez le véhicule', 'Modèle, année, budget et provenance souhaitée.'],
  ['Nous vous envoyons un devis', 'Prix du véhicule, transport, droits et frais détaillés.'],
  ['Vous validez et payez l’acompte', 'Le véhicule est réservé à votre nom.'],
  ['Expédition et suivi', 'Vous recevez les documents et les étapes du transport.'],
  ['Dédouanement et remise', 'Nous finalisons les démarches et vous remettons les clés.'],
];

export default async function Order() {
  const tenant = await getTenant();
  if (!tenant || !tenant.modules.includes('order')) notFound();
  const catalog = await getVehicles('order', {}, 6);
  return (
    <div className="wrap py-12">
      <h1 className="text-4xl font-bold md:text-5xl">Commander un véhicule</h1>
      <p className="mt-3 max-w-xl text-muted">Vous choisissez le modèle. Nous gérons l’achat, le transport et le dédouanement, avec un devis clair avant tout paiement.</p>
      <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_420px]">
        <ol className="space-y-6 border-l border-line pl-6">
          {STEPS.map(([t, d], i) => (
            <li key={t} className="relative">
              <span className="absolute -left-[37px] flex h-6 w-6 items-center justify-center rounded-full bg-accent text-xs font-bold text-white">{i + 1}</span>
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="text-sm text-muted">{d}</p>
            </li>
          ))}
        </ol>
        <div><h2 className="mb-3 text-xl font-bold">Demander un devis</h2><LeadForm tenantId={tenant.id} kind="order" showOrderFields subject="Commande véhicule" whatsapp={tenant.whatsapp} submitLabel="Recevoir mon devis" /></div>
      </div>
      {catalog.length > 0 && (
        <section className="mt-20">
          <h2 className="mb-6 text-3xl font-bold">Modèles disponibles sur commande</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{catalog.map((v) => <VehicleCard key={v.id} v={v} currency={tenant.currency} href={`/vente/${v.id}`} />)}</div>
        </section>
      )}
    </div>
  );
}
