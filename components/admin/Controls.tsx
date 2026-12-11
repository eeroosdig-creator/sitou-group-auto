'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export function LogoutButton() {
  const router = useRouter();
  return <button className="btn btn-ghost" onClick={async () => { await createClient().auth.signOut(); router.replace('/admin/login'); router.refresh(); }}>Déconnexion</button>;
}

export function StatusSelect({ table, id, value, options }: { table: string; id: string; value: string; options: Record<string, string> }) {
  const router = useRouter();
  const [v, setV] = useState(value);
  const [err, setErr] = useState('');
  async function change(next: string) {
    setErr('');
    const { error } = await createClient().from(table).update({ status: next }).eq('id', id);
    if (error) {
      setErr(error.code === '23P01' ? 'Dates déjà confirmées pour cet élément.' : 'Mise à jour refusée.');
      return;
    }
    setV(next); router.refresh();
  }
  return (
    <div>
      <select aria-label="Statut" value={v} onChange={(e) => change(e.target.value)} className="input !w-auto !py-1.5">
        {Object.entries(options).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>
      {err && <p role="alert" className="mt-1 text-xs font-medium text-red-600">{err}</p>}
    </div>
  );
}

export function DeleteButton({ table, id, label }: { table: string; id: string; label: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button className="btn btn-ghost !px-3 !py-1.5 text-red-600" disabled={busy} onClick={async () => {
      if (!confirm(`Supprimer « ${label} » ? Cette action est définitive.`)) return;
      setBusy(true);
      const { error } = await createClient().from(table).delete().eq('id', id);
      setBusy(false);
      if (error) return alert('Suppression refusée.');
      router.refresh();
    }}>Supprimer</button>
  );
}
