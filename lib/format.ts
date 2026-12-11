export function money(n: number | null | undefined, currency = 'XOF') {
  if (n == null) return '—';
  const label = currency === 'XOF' ? 'FCFA' : currency;
  return `${Math.round(n).toLocaleString('fr-FR')} ${label}`;
}
export function waLink(number: string | null | undefined, text: string) {
  const n = (number ?? '').replace(/\D/g, '');
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(text)}` : '#';
}
export function hexToRgb(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return '27 79 224';
  const v = parseInt(m[1], 16);
  return `${(v >> 16) & 255} ${(v >> 8) & 255} ${v & 255}`;
}
export function daysBetween(start: string, end: string) {
  const a = new Date(start + 'T00:00:00Z').getTime();
  const b = new Date(end + 'T00:00:00Z').getTime();
  return Math.max(1, Math.round((b - a) / 86400000) + 1);
}
export const VEHICLE_STATUS: Record<string, string> = {
  draft: 'Brouillon', available: 'Disponible', reserved: 'Réservé', sold: 'Vendu',
  on_order: 'Sur commande', maintenance: 'En maintenance',
};
export const BOOKING_STATUS: Record<string, string> = {
  pending: 'En attente', confirmed: 'Confirmée', cancelled: 'Annulée', completed: 'Terminée',
};
export const LEAD_KIND: Record<string, string> = {
  order: 'Commande', sale_inquiry: 'Demande d’achat', contact: 'Contact', quote: 'Devis', visit: 'Demande de visite', owner: 'Propriétaire',
};
export const LEAD_STATUS: Record<string, string> = {
  new: 'Nouveau', contacted: 'Contacté', quoted: 'Devis envoyé', won: 'Gagné', lost: 'Perdu',
};
export const imagesOf = (x: { image_url: string | null; gallery: string[] }) =>
  x.gallery?.length ? x.gallery : x.image_url ? [x.image_url] : [];

export const LISTING_LABEL: Record<string, string> = { furnished_rent: 'Meublé', rent: 'À louer', sale: 'À vendre' };
export const PROPERTY_LABEL: Record<string, string> = {
  appartement: 'Appartement', studio: 'Studio', maison: 'Maison', villa: 'Villa',
  terrain: 'Terrain', bureau: 'Bureau', boutique: 'Boutique', entrepot: 'Entrepôt',
};
export const PROPERTY_STATUS: Record<string, string> = {
  draft: 'Brouillon', available: 'Disponible', reserved: 'Réservé', maintenance: 'En maintenance', sold: 'Vendu', rented: 'Loué',
};
export function propertyPrice(a: { listing_type: string; price_sale: number | null; price_month: number | null; price_night: number | null }, currency: string) {
  if (a.listing_type === 'sale') return money(a.price_sale, currency);
  if (a.listing_type === 'rent') return `${money(a.price_month, currency)} / mois`;
  return a.price_night != null ? `${money(a.price_night, currency)} / nuit` : `${money(a.price_month, currency)} / mois`;
}
