'use client';
import { useMemo, useRef, useState } from 'react';
import { submitForm } from '@/lib/submit';
import { Turnstile, turnstileEnabled } from '@/components/Turnstile';
import { daysBetween, money, waLink } from '@/lib/format';
import type { BlockedRange } from '@/lib/types';

type Props = {
  tenantId: string; kind: 'vehicle' | 'apartment'; targetId: string; title: string;
  unitPrice: number | null; unitLabel: 'jour' | 'nuit'; currency: string;
  blocked: BlockedRange[]; whatsapp: string | null; disabled?: boolean;
};

export function BookingForm({ tenantId, kind, targetId, title, unitPrice, unitLabel, currency, blocked, whatsapp, disabled }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [trap, setTrap] = useState('');
  const [token, setToken] = useState('');
  const started = useRef(Date.now());
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  const conflict = useMemo(
    () => !!start && !!end && blocked.some((b) => start <= b.end_date && end >= b.start_date),
    [start, end, blocked],
  );
  const days = start && end && end >= start ? daysBetween(start, end) : 0;
  const total = unitPrice != null && days ? unitPrice * days : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (trap) return setState('done');
    if (!start || !end || end < start) return setError('Choisissez des dates valides.');
    if (conflict) return setError('Ces dates ne sont plus disponibles. Choisissez une autre période.');
    if (name.trim().length < 2 || phone.trim().length < 6) return setError('Indiquez votre nom et un numéro de téléphone valide.');
    if (turnstileEnabled && !token) return setError('Validez la vérification anti-robot.');
    setState('sending');
    const res = await submitForm('booking', {
      tenant_id: tenantId,
      vehicle_id: kind === 'vehicle' ? targetId : null,
      apartment_id: kind === 'apartment' ? targetId : null,
      start_date: start, end_date: end,
      customer_name: name.trim(), customer_phone: phone.trim(),
      customer_email: email.trim() || null, notes: notes.trim() || null,
      total_price: total, status: 'pending',
    }, { startedAt: started.current, token });
    if (!res.ok) { setState('idle'); return setError(res.error); }
    setState('done');
  }

  const message = `Bonjour, je viens de demander une réservation : ${title}, du ${start} au ${end}${total ? ` (${money(total, currency)})` : ''}. Nom : ${name}.`;

  if (state === 'done') {
    return (
      <div role="status" className="rounded-2xl border border-line bg-white p-6">
        <p className="font-display text-xl font-semibold">Demande envoyée</p>
        <p className="mt-2 text-sm text-muted">Nous confirmons votre réservation après vérification. Pour aller plus vite, écrivez-nous sur WhatsApp.</p>
        <a className="btn btn-primary mt-4" target="_blank" rel="noopener" href={waLink(whatsapp, message)}>Confirmer sur WhatsApp</a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-line bg-white p-6" noValidate>
      <p className="font-display text-2xl font-bold">{unitPrice != null ? money(unitPrice, currency) : 'Sur devis'}<span className="ml-1 text-sm font-normal text-muted">par {unitLabel}</span></p>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="start">Du</label><input id="start" type="date" min={today} value={start} onChange={(e) => { setStart(e.target.value); if (end && e.target.value > end) setEnd(''); }} className="input" required /></div>
        <div><label className="label" htmlFor="end">Au</label><input id="end" type="date" min={start || today} value={end} onChange={(e) => setEnd(e.target.value)} className="input" required /></div>
      </div>
      {blocked.length > 0 && (
        <p className="text-xs text-muted">Déjà réservé : {blocked.slice(0, 4).map((b) => `${b.start_date} au ${b.end_date}`).join(' ; ')}</p>
      )}
      {conflict && <p role="alert" className="text-sm font-medium text-red-600">Ces dates chevauchent une réservation confirmée.</p>}
      <div><label className="label" htmlFor="name">Nom complet</label><input id="name" value={name} onChange={(e) => setName(e.target.value)} className="input" autoComplete="name" required /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="phone">Téléphone</label><input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" autoComplete="tel" placeholder="+228 …" required /></div>
        <div><label className="label" htmlFor="email">Email (facultatif)</label><input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" autoComplete="email" /></div>
      </div>
      <div><label className="label" htmlFor="notes">Précisions (lieu de remise, chauffeur…)</label><textarea id="notes" rows={2} maxLength={1000} value={notes} onChange={(e) => setNotes(e.target.value)} className="input" /></div>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} className="hidden" aria-hidden="true" />
      <Turnstile onToken={setToken} />
      {total != null && <div className="flex items-center justify-between border-t border-line pt-4 text-sm"><span className="text-muted">{days} {unitLabel}{days > 1 ? 's' : ''}</span><span className="font-display text-lg font-bold">{money(total, currency)}</span></div>}
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
      <button className="btn btn-primary w-full" disabled={disabled || state === 'sending' || conflict}>{disabled ? 'Non réservable actuellement' : state === 'sending' ? 'Envoi…' : 'Demander la réservation'}</button>
      <p className="text-center text-xs text-muted">Aucun paiement maintenant. Nous confirmons avec vous.</p>
    </form>
  );
}
