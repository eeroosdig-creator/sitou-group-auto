import { requireAdmin } from '@/lib/admin';
import { SettingsForm } from '@/components/admin/SettingsForm';

export const dynamic = 'force-dynamic';

export default async function Settings() {
  const { tenant, role } = await requireAdmin();
  if (!tenant) return null;
  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Réglages</h1>
      {role === 'owner' ? <SettingsForm tenant={tenant} /> : <p className="text-muted">Seul le propriétaire peut modifier les réglages.</p>}
    </div>
  );
}
