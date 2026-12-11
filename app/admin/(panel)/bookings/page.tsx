import { requireAdmin } from '@/lib/admin';
import { StatusSelect } from '@/components/admin/Controls';
import { BOOKING_STATUS, money, waLink } from '@/lib/format';

export const dynamic = 'force-dynamic';
type Row = { id: string; start_date: string; end_date: string; customer_name: string; customer_phone: string; notes: string | null; total_price: number | null; status: string; vehicles: { name: string } | null; apartments: { title: string } | null };

export default async function Bookings() {
  const { supabase, tenant } = await requireAdmin();
  if (!tenant) return null;
  const { data } = await supabase.from('bookings').select('id,start_date,end_date,customer_name,customer_phone,notes,total_price,status,vehicles(name),apartments(title)').eq('tenant_id', tenant.id).order('created_at', { ascending: false }).limit(200);
  const rows = (data as unknown as Row[]) ?? [];
  return (
    <div>
      <h1 className="text-3xl font-bold">Réservations</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">Une réservation confirmée bloque les dates sur le site. Deux confirmations ne peuvent pas se chevaucher sur le même véhicule ou logement.</p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line text-xs text-muted"><tr><th className="p-3">Élément</th><th className="p-3">Dates</th><th className="p-3">Client</th><th className="p-3">Total</th><th className="p-3">Statut</th></tr></thead>
          <tbody>
            {rows.map((b) => {
              const item = b.vehicles?.name ?? b.apartments?.title ?? '—';
              return (
                <tr key={b.id} className="border-b border-line align-top last:border-0">
                  <td className="p-3 font-medium">{item}</td>
                  <td className="p-3">{b.start_date} au {b.end_date}</td>
                  <td className="p-3">{b.customer_name}<a className="block text-xs text-accent" target="_blank" rel="noopener" href={waLink(b.customer_phone, `Bonjour ${b.customer_name}, au sujet de votre réservation ${item} du ${b.start_date} au ${b.end_date}.`)}>{b.customer_phone}</a>{b.notes && <span className="block text-xs text-muted">{b.notes}</span>}</td>
                  <td className="p-3">{money(b.total_price, tenant.currency)}</td>
                  <td className="p-3"><StatusSelect table="bookings" id={b.id} value={b.status} options={BOOKING_STATUS} /></td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={5} className="p-8 text-center text-muted">Aucune réservation pour le moment.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
