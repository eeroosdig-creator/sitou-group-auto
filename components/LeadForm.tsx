'use client';
import { useRef, useState } from 'react';
import { submitForm } from '@/lib/submit';
import { Turnstile, turnstileEnabled } from '@/components/Turnstile';
import { waLink } from '@/lib/format';

type Props = {
  tenantId: string; kind: 'order' | 'sale_inquiry' | 'contact' | 'quote' | 'visit' | 'owner';
  vehicleId?: string; apartmentId?: string; subject?: string; whatsapp: string | null;
  submitLabel?: string; showOrderFields?: boolean; showOwnerFields?: boolean;
};

export function LeadForm({ tenantId, kind, vehicleId, apartmentId, subject, whatsapp, submitLabel = 'Envoyer la demande', showOrderFields, showOwnerFields }: Props) {
  const [f, setF] = useState({ name: '', phone: '', email: '', message: '', model: '', budget: '', year: '', origin: 'Europe', asset: 'Appartement', place: '', expected: '', trap: '' });
  const [token, setToken] = useState('');
  const started = useRef(Date.now());
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (f.trap) return setState('done');
    if (f.name.trim().length < 2 || f.phone.trim().length < 6) return setError('Indiquez votre nom et un numéro de téléphone valide.');
    if (showOrderFields && !f.model.trim()) return setError('Indiquez la marque ou le modèle recherché.');
    if (showOwnerFields && !f.place.trim()) return setError('Indiquez la ville ou le quartier du bien.');
    if (turnstileEnabled && !token) return setError('Validez la vérification anti-robot.');
    setState('sending');
    const details = showOrderFields ? { model: f.model.trim(), budget: f.budget.trim(), year: f.year.trim(), origin: f.origin } : showOwnerFields ? { asset: f.asset, place: f.place.trim(), expected: f.expected.trim() } : {};
    const res = await submitForm('lead', {
      tenant_id: tenantId, kind, vehicle_id: vehicleId ?? null, apartment_id: apartmentId ?? null,
      name: f.name.trim(), phone: f.phone.trim(), email: f.email.trim() || null,
      message: [subject, f.message.trim()].filter(Boolean).join(' — ') || null, details, status: 'new',
    }, { startedAt: started.current, token });
    if (!res.ok) { setState('idle'); return setError(res.error); }
    setState('done');
  }

  if (state === 'done') {
    return (
      <div role="status" className="rounded-2xl border border-line bg-white p-6">
        <p className="font-display text-xl font-semibold">Demande reçue</p>
        <p className="mt-2 text-sm text-muted">Nous vous répondons rapidement. Pour accélérer, continuez sur WhatsApp.</p>
        <a className="btn btn-primary mt-4" target="_blank" rel="noopener" href={waLink(whatsapp, `Bonjour, je viens d’envoyer une demande${subject ? ` (${subject})` : ''}. Nom : ${f.name}.`)}>Continuer sur WhatsApp</a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-6" noValidate>
      {showOrderFields && (
        <>
          <div><label className="label" htmlFor="model">Véhicule recherché</label><input id="model" value={f.model} onChange={set('model')} className="input" placeholder="Toyota RAV4, Hyundai Tucson…" required /></div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label" htmlFor="year">Année min.</label><input id="year" inputMode="numeric" value={f.year} onChange={set('year')} className="input" placeholder="2020" /></div>
            <div><label className="label" htmlFor="budget">Budget (FCFA)</label><input id="budget" inputMode="numeric" value={f.budget} onChange={set('budget')} className="input" /></div>
            <div><label className="label" htmlFor="origin">Provenance</label><select id="origin" value={f.origin} onChange={set('origin')} className="input"><option>Europe</option><option>Japon</option><option>Chine</option><option>USA</option><option>Dubaï</option></select></div>
          </div>
        </>
      )}
      {showOwnerFields && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label" htmlFor="asset">Votre bien</label><select id="asset" value={f.asset} onChange={set('asset')} className="input"><option>Appartement</option><option>Maison / villa</option><option>Terrain</option><option>Bureau / boutique</option><option>Véhicule</option></select></div>
            <div><label className="label" htmlFor="place">Ville ou quartier</label><input id="place" value={f.place} onChange={set('place')} className="input" required /></div>
          </div>
          <div><label className="label" htmlFor="expected">Loyer ou prix souhaité (FCFA, facultatif)</label><input id="expected" inputMode="numeric" value={f.expected} onChange={set('expected')} className="input" /></div>
        </>
      )}
      <div><label className="label" htmlFor="l-name">Nom complet</label><input id="l-name" value={f.name} onChange={set('name')} className="input" autoComplete="name" required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="l-phone">Téléphone</label><input id="l-phone" type="tel" value={f.phone} onChange={set('phone')} className="input" autoComplete="tel" placeholder="+228 …" required /></div>
        <div><label className="label" htmlFor="l-email">Email (facultatif)</label><input id="l-email" type="email" value={f.email} onChange={set('email')} className="input" autoComplete="email" /></div>
      </div>
      <div><label className="label" htmlFor="l-msg">Message</label><textarea id="l-msg" rows={3} maxLength={1500} value={f.message} onChange={set('message')} className="input" /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={f.trap} onChange={set('trap')} className="hidden" aria-hidden="true" />
      <Turnstile onToken={setToken} />
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={state === 'sending'}>{state === 'sending' ? 'Envoi…' : submitLabel}</button>
    </form>
  );
}
