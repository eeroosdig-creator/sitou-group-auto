import { requireAdmin } from '@/lib/admin';
import { StatusSelect } from '@/components/admin/Controls';
import { LEAD_KIND, LEAD_STATUS, waLink } from '@/lib/format';
import type { Lead } from '@/lib/types';

export const dynamic = 'force-dynamic';
const LABELS: Record<string, string> = { model: 'Modèle', budget: 'Budget', year: 'Année min.', origin: 'Provenance', asset: 'Bien', place: 'Lieu', expected: 'Prix souhaité' };

export default async function Leads() {
  const { supabase, tenant } = await requireAdmin();
  if (!tenant) return null;
  const { data } = await supabase.from('leads').select('*').eq('tenant_id', tenant.id).order('created_at', { ascending: false }).limit(200);
  const rows = (data as Lead[]) ?? [];
  return (
    <div>
      <h1 className="text-3xl font-bold">Demandes</h1>
      <div className="mt-6 space-y-3">
        {rows.map((l) => (
          <article key={l.id} className="rounded-2xl border border-line bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{l.name} <span className="pill ml-2">{LEAD_KIND[l.kind]}</span></p>
                <a className="text-sm text-accent" target="_blank" rel="noopener" href={waLink(l.phone, `Bonjour ${l.name}, nous avons bien reçu votre demande.`)}>{l.phone}</a>
                {l.email && <span className="ml-3 text-sm text-muted">{l.email}</span>}
              </div>
              <StatusSelect table="leads" id={l.id} value={l.status} options={LEAD_STATUS} />
            </div>
            {l.message && <p className="mt-3 text-sm text-muted">{l.message}</p>}
            {Object.keys(l.details ?? {}).length > 0 && (
              <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">{Object.entries(l.details).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="inline text-muted">{LABELS[k] ?? k} : </dt><dd className="inline font-medium">{String(v)}</dd></div>)}</dl>
            )}
            <p className="mt-3 text-xs text-muted">{new Date(l.created_at).toLocaleString('fr-FR')}</p>
          </article>
        ))}
        {!rows.length && <p className="rounded-2xl border border-dashed border-line bg-white p-8 text-center text-muted">Aucune demande pour le moment.</p>}
      </div>
    </div>
  );
}
