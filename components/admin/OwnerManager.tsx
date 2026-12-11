'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DeleteButton } from '@/components/admin/Controls';
import type { Owner } from '@/lib/types';

const EMPTY = { name: '', phone: '', email: '', commission_pct: '', notes: '' };

export function OwnerManager({ tenantId, owners, counts }: { tenantId: string; owners: Owner[]; counts: Record<string, number> }) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [f, setF] = useState(EMPTY);
  const [error, setError] = useState('');
  const set = (k: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  function edit(o: Owner) {
    setEditing(o.id);
    setF({ name: o.name, phone: o.phone ?? '', email: o.email ?? '', commission_pct: o.commission_pct?.toString() ?? '', notes: o.notes ?? '' });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (f.name.trim().length < 2) return setError('Indiquez le nom du propriétaire.');
    const pct = f.commission_pct.trim() === '' ? null : Number(f.commission_pct);
    if (pct != null && (isNaN(pct) || pct < 0 || pct > 100)) return setError('La commission doit être entre 0 et 100.');
    const row = { tenant_id: tenantId, name: f.name.trim(), phone: f.phone.trim() || null, email: f.email.trim() || null, commission_pct: pct, notes: f.notes.trim() || null };
    const sb = createClient();
    const { error: err } = editing ? await sb.from('owners').update(row).eq('id', editing) : await sb.from('owners').insert(row);
    if (err) return setError('Enregistrement refusé : ' + err.message);
    setEditing(null); setF(EMPTY); router.refresh();
  }

  return (
    <div>
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-line bg-white p-5">
        <p className="font-display text-lg font-semibold">{editing ? 'Modifier le propriétaire' : 'Ajouter un propriétaire'}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="o-name">Nom</label><input id="o-name" value={f.name} onChange={set('name')} className="input" required /></div>
          <div><label className="label" htmlFor="o-phone">Téléphone</label><input id="o-phone" value={f.phone} onChange={set('phone')} className="input" /></div>
          <div><label className="label" htmlFor="o-mail">Email</label><input id="o-mail" type="email" value={f.email} onChange={set('email')} className="input" /></div>
          <div><label className="label" htmlFor="o-com">Commission (%)</label><input id="o-com" inputMode="decimal" value={f.commission_pct} onChange={set('commission_pct')} className="input" /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="o-notes">Notes internes</label><textarea id="o-notes" rows={2} value={f.notes} onChange={set('notes')} className="input" /></div>
        </div>
        {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
        <div className="flex gap-3"><button className="btn btn-primary">{editing ? 'Enregistrer' : 'Ajouter'}</button>{editing && <button type="button" className="btn btn-ghost" onClick={() => { setEditing(null); setF(EMPTY); }}>Annuler</button>}</div>
      </form>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-white">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-line text-xs text-muted"><tr><th className="p-3">Propriétaire</th><th className="p-3">Contact</th><th className="p-3">Commission</th><th className="p-3">Biens</th><th className="p-3"></th></tr></thead>
          <tbody>
            {owners.map((o) => (
              <tr key={o.id} className="border-b border-line align-top last:border-0">
                <td className="p-3 font-medium">{o.name}{o.notes && <span className="block text-xs font-normal text-muted">{o.notes}</span>}</td>
                <td className="p-3">{o.phone}<span className="block text-xs text-muted">{o.email}</span></td>
                <td className="p-3">{o.commission_pct != null ? `${o.commission_pct} %` : '—'}</td>
                <td className="p-3">{counts[o.id] ?? 0}</td>
                <td className="p-3"><div className="flex justify-end gap-2"><button className="btn btn-ghost !px-3 !py-1.5" onClick={() => edit(o)}>Modifier</button><DeleteButton table="owners" id={o.id} label={o.name} /></div></td>
              </tr>
            ))}
            {!owners.length && <tr><td colSpan={5} className="p-8 text-center text-muted">Aucun propriétaire. Ajoutez le premier pour lui rattacher des biens.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
