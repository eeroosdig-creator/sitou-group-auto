import { requireAdmin } from '@/lib/admin';
import { OwnerManager } from '@/components/admin/OwnerManager';
import type { Owner } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Owners() {
  const { supabase, tenant } = await requireAdmin();
  if (!tenant) return null;
  const [{ data: o }, { data: v }, { data: a }] = await Promise.all([
    supabase.from('owners').select('*').eq('tenant_id', tenant.id).order('name'),
    supabase.from('vehicles').select('owner_id').eq('tenant_id', tenant.id).not('owner_id', 'is', null),
    supabase.from('apartments').select('owner_id').eq('tenant_id', tenant.id).not('owner_id', 'is', null),
  ]);
  const counts: Record<string, number> = {};
  [...(v ?? []), ...(a ?? [])].forEach((r: { owner_id: string | null }) => { if (r.owner_id) counts[r.owner_id] = (counts[r.owner_id] ?? 0) + 1; });
  return (
    <div>
      <h1 className="text-3xl font-bold">Propriétaires et bailleurs</h1>
      <p className="mb-6 mt-2 max-w-xl text-sm text-muted">Ces informations sont internes : elles ne sont jamais visibles sur le site. Rattachez un propriétaire à chaque bien depuis sa fiche.</p>
      <OwnerManager tenantId={tenant.id} owners={(o as Owner[]) ?? []} counts={counts} />
    </div>
  );
}
