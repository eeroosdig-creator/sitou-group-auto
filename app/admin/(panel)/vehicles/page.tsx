import Link from 'next/link';
import { requireAdmin } from '@/lib/admin';
import { DeleteButton, StatusSelect } from '@/components/admin/Controls';
import { money, VEHICLE_STATUS } from '@/lib/format';
import type { Vehicle } from '@/lib/types';

export const dynamic = 'force-dynamic';
const TYPE: Record<string, string> = { rent: 'Location', sale: 'Vente', order: 'Commande' };

export default async function Vehicles() {
  const { supabase, tenant } = await requireAdmin();
  if (!tenant) return null;
  const { data } = await supabase.from('vehicles').select('*').eq('tenant_id', tenant.id).order('created_at', { ascending: false });
  const list = (data as Vehicle[]) ?? [];
  return (
    <div>
      <div className="flex items-center justify-between"><h1 className="text-3xl font-bold">Véhicules</h1><Link href="/admin/vehicles/new" className="btn btn-primary">Ajouter</Link></div>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs text-muted"><tr><th className="p-3">Véhicule</th><th className="p-3">Type</th><th className="p-3">Prix</th><th className="p-3">Statut</th><th className="p-3"></th></tr></thead>
          <tbody>
            {list.map((v) => (
              <tr key={v.id} className="border-b border-line last:border-0">
                <td className="p-3 font-medium">{v.name}</td>
                <td className="p-3 text-muted">{TYPE[v.listing_type]}</td>
                <td className="p-3">{v.listing_type === 'rent' ? `${money(v.price, tenant.currency)} / jour` : money(v.sale_price, tenant.currency)}</td>
                <td className="p-3"><StatusSelect table="vehicles" id={v.id} value={v.status} options={VEHICLE_STATUS} /></td>
                <td className="p-3"><div className="flex justify-end gap-2"><Link href={`/admin/vehicles/${v.id}`} className="btn btn-ghost !px-3 !py-1.5">Modifier</Link><DeleteButton table="vehicles" id={v.id} label={v.name} /></div></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={5} className="p-8 text-center text-muted">Aucun véhicule. Ajoutez le premier pour le voir sur le site.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
