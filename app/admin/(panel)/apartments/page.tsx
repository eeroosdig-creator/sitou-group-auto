import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { DeleteButton, StatusSelect } from '@/components/admin/Controls';
import { LISTING_LABEL, propertyPrice, PROPERTY_LABEL, PROPERTY_STATUS } from '@/lib/format';
import type { Apartment } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Apartments() {
  const { supabase, tenant } = await requireAdmin();
  if (!tenant) return null;
  const { data } = await supabase.from('apartments').select('*').eq('tenant_id', tenant.id).order('created_at', { ascending: false });
  const list = (data as Apartment[]) ?? [];
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-3xl font-bold">Immobilier</h1><Link href="/admin/apartments/new" className="btn btn-primary">Ajouter</Link></div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs text-muted"><tr><th className="p-3">Bien</th><th className="p-3">Annonce</th><th className="p-3">Tarif</th><th className="p-3">Statut</th><th className="p-3"></th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.id} className="border-b border-line last:border-0">
                <td className="p-3 font-medium">{a.title}<span className="block text-xs font-normal text-muted">{[a.district, a.city].filter(Boolean).join(', ')}</span></td>
                <td className="p-3 text-muted">{LISTING_LABEL[a.listing_type]}<span className="block text-xs">{PROPERTY_LABEL[a.property_type]}</span></td>
                <td className="p-3">{propertyPrice(a, tenant.currency)}</td>
                <td className="p-3"><StatusSelect table="apartments" id={a.id} value={a.status} options={PROPERTY_STATUS} /></td>
                <td className="p-3"><div className="flex justify-end gap-2"><Link href={`/admin/apartments/${a.id}`} className="btn btn-ghost !px-3 !py-1.5">Modifier</Link><DeleteButton table="apartments" id={a.id} label={a.title} /></div></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={5} className="p-8 text-center text-muted">Aucune annonce. Ajoutez la première pour la voir sur le site.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
