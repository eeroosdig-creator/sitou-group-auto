import { createClient } from '@/lib/supabase/client';

const SERVER_MODE = process.env.NEXT_PUBLIC_FORMS_SERVER === '1';
export const GENERIC_ERROR = 'Envoi impossible pour le moment. Réessayez ou écrivez-nous sur WhatsApp.';
export const RATE_ERROR = 'Trop de demandes en peu de temps. Réessayez dans quelques minutes ou écrivez-nous sur WhatsApp.';
export const TOO_FAST_ERROR = 'Envoi trop rapide. Vérifiez votre saisie puis réessayez.';
export const MIN_FILL_MS = 2000;

export type SubmitResult = { ok: true } | { ok: false; error: string };

/** Envoie une réservation ou une demande. Mode serveur (anti-robot + limites) si NEXT_PUBLIC_FORMS_SERVER=1. */
export async function submitForm(
  type: 'booking' | 'lead',
  row: Record<string, unknown>,
  ctx: { startedAt: number; token?: string },
): Promise<SubmitResult> {
  const elapsed = Date.now() - ctx.startedAt;
  if (elapsed < MIN_FILL_MS) return { ok: false, error: TOO_FAST_ERROR };

  if (SERVER_MODE) {
    try {
      const res = await fetch('/api/submit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ type, row, token: ctx.token ?? '', elapsed }),
      });
      if (res.ok) return { ok: true };
      const j = (await res.json().catch(() => ({}))) as { error?: string };
      return { ok: false, error: j.error ?? GENERIC_ERROR };
    } catch {
      return { ok: false, error: GENERIC_ERROR };
    }
  }

  const { error } = await createClient().from(type === 'booking' ? 'bookings' : 'leads').insert(row);
  if (!error) return { ok: true };
  return { ok: false, error: error.message?.includes('rate_limited') ? RATE_ERROR : GENERIC_ERROR };
}
