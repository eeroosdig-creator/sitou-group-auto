'use client';
import { useState } from 'react';
import Image from 'next/image';
import { createClient } from '@/lib/supabase/client';

export function ImageUploader({ tenantId, value, onChange }: { tenantId: string; value: string[]; onChange: (v: string[]) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setErr('');
    const sb = createClient();
    const urls: string[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith('image/')) { setErr('Seules les images sont acceptées.'); continue; }
      if (file.size > 8 * 1024 * 1024) { setErr('Image trop lourde (8 Mo maximum).'); continue; }
      const ext = (file.name.split('.').pop() ?? 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      const path = `${tenantId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await sb.storage.from('media').upload(path, file, { contentType: file.type });
      if (error) { setErr('Envoi impossible : ' + error.message); continue; }
      urls.push(sb.storage.from('media').getPublicUrl(path).data.publicUrl);
    }
    setBusy(false);
    if (urls.length) onChange([...value, ...urls]);
  }

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        {value.map((src, i) => (
          <div key={src} className="w-28">
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-ink/5"><Image src={src} alt={`Photo ${i + 1}`} fill sizes="112px" className="object-cover" /></div>
            <div className="mt-1 flex justify-between text-xs">
              {i > 0 ? <button type="button" className="text-accent" onClick={() => onChange([src, ...value.filter((x) => x !== src)])}>En premier</button> : <span className="text-muted">Principale</span>}
              <button type="button" className="text-red-600" onClick={() => onChange(value.filter((x) => x !== src))}>Retirer</button>
            </div>
          </div>
        ))}
      </div>
      <label className="btn btn-ghost mt-3 cursor-pointer">
        {busy ? 'Envoi…' : 'Ajouter des photos'}
        <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple className="sr-only" disabled={busy} onChange={(e) => { upload(e.target.files); e.target.value = ''; }} />
      </label>
      {err && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{err}</p>}
    </div>
  );
}
