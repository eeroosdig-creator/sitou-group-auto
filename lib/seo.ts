import type { Apartment, Tenant, Vehicle } from '@/lib/types';

export type Service = {
  key: string; module: 'rent' | 'sale' | 'order' | 'apartments';
  title: (city: string) => string; h1: (city: string) => string; description: (city: string) => string;
  intro: (city: string) => string; cta: string; listPath: string;
  vehicles?: Vehicle['listing_type']; listing?: Apartment['listing_type']; property?: string;
  faq: (city: string) => [string, string][];
};

export const slugify = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const SERVICES: Service[] = [
  {
    key: 'location-voiture', module: 'rent', vehicles: 'rent', listPath: '/location', cta: 'Voir toute la flotte',
    title: (c) => `Location de voiture à ${c}`, h1: (c) => `Location de voiture à ${c}`,
    description: (c) => `Louez une voiture à ${c} : SUV, berlines, pick-up, avec ou sans chauffeur. Prix par jour affichés, réservation rapide.`,
    intro: (c) => `Cherchez un véhicule à ${c} pour un jour, une semaine ou plus ? Chaque voiture de notre flotte est présentée avec son prix par jour, sa boîte, son carburant et son nombre de places. Vous choisissez le véhicule exact, vous indiquez vos dates, et nous confirmons votre réservation.`,
    faq: (c) => [
      [`Quels documents faut-il pour louer une voiture à ${c} ?`, 'En général une pièce d’identité valide et un permis de conduire. Nous vous confirmons la liste exacte à la réservation.'],
      ['Peut-on louer avec chauffeur ?', 'Oui, selon les véhicules. L’annonce indique si le service est avec ou sans chauffeur.'],
      ['Comment réserver ?', 'Choisissez un véhicule, indiquez vos dates et vos coordonnées. Les dates déjà confirmées par d’autres clients ne sont pas proposées. Nous vous répondons pour confirmer.'],
    ],
  },
  {
    key: 'voiture-a-vendre', module: 'sale', vehicles: 'sale', listPath: '/vente', cta: 'Voir toutes les annonces',
    title: (c) => `Voitures à vendre à ${c}`, h1: (c) => `Voitures à vendre à ${c}`,
    description: (c) => `Achetez une voiture neuve ou d’occasion à ${c}. Année, kilométrage et prix indiqués, visite sur rendez-vous.`,
    intro: (c) => `Retrouvez les véhicules à vendre à ${c}. Chaque annonce précise l’année, le kilométrage, la boîte et le prix. Demandez une visite en ligne : nous organisons un rendez-vous pour voir et essayer le véhicule.`,
    faq: () => [
      ['Puis-je voir le véhicule avant d’acheter ?', 'Oui. Utilisez le bouton « Demander une visite » sur l’annonce, nous fixons un rendez-vous.'],
      ['Les prix sont-ils négociables ?', 'Le prix affiché est le prix demandé. Contactez-nous pour en discuter.'],
      ['Ne trouvez-vous pas le modèle voulu ?', 'Nous pouvons l’importer sur commande, avec un devis détaillé avant tout paiement.'],
    ],
  },
  {
    key: 'importer-voiture', module: 'order', vehicles: 'order', listPath: '/commande', cta: 'Demander un devis',
    title: (c) => `Importer une voiture à ${c}`, h1: (c) => `Commander et importer une voiture à ${c}`,
    description: (c) => `Commandez le véhicule de votre choix, livré à ${c} : achat, transport et dédouanement avec devis clair avant paiement.`,
    intro: (c) => `Vous voulez un modèle précis livré à ${c} ? Décrivez-le, nous vous envoyons un devis avec le prix du véhicule, le transport, les droits et les frais. Vous validez avant de payer, puis vous suivez les étapes jusqu’à la remise des clés.`,
    faq: () => [
      ['Combien de temps dure une importation ?', 'Le délai dépend de la provenance et du transport. Il figure dans le devis.'],
      ['Que comprend le devis ?', 'Le prix du véhicule, le transport, les droits et taxes et nos frais, détaillés ligne par ligne.'],
      ['Puis-je choisir la provenance ?', 'Oui : Europe, Japon, Chine, USA ou Dubaï, selon le modèle recherché.'],
    ],
  },
  {
    key: 'appartement-meuble', module: 'apartments', listing: 'furnished_rent', listPath: '/immobilier?type=meuble', cta: 'Voir les meublés',
    title: (c) => `Appartement meublé à ${c}`, h1: (c) => `Appartements meublés à ${c}`,
    description: (c) => `Appartements meublés et équipés à ${c}, du court au long séjour. Prix par nuit ou par mois, réservation en ligne.`,
    intro: (c) => `Séjournez à ${c} dans un appartement meublé et équipé. Chaque annonce indique les équipements inclus, la capacité et le prix par nuit ou par mois. Choisissez vos dates : les périodes déjà réservées sont signalées.`,
    faq: () => [
      ['Que contient un appartement meublé ?', 'Chaque annonce liste les équipements inclus (meubles, cuisine, climatisation, Wi-Fi, etc.).'],
      ['Peut-on réserver pour un mois ?', 'Oui, lorsqu’un prix mensuel est indiqué. Sinon, le total est calculé à la nuit.'],
      ['Y a-t-il une caution ?', 'Si une caution est demandée, elle est indiquée sur l’annonce.'],
    ],
  },
  {
    key: 'logement-a-louer', module: 'apartments', listing: 'rent', listPath: '/immobilier?type=louer', cta: 'Voir les logements à louer',
    title: (c) => `Logement à louer à ${c}`, h1: (c) => `Maisons et appartements à louer à ${c}`,
    description: (c) => `Maisons, appartements, bureaux et boutiques à louer à ${c}. Loyer mensuel et caution affichés, visite sur demande.`,
    intro: (c) => `Trouvez un logement à louer à ${c}. Les annonces indiquent le loyer mensuel, la caution, la surface et le quartier. Demandez une visite en ligne, nous vous rappelons pour fixer un rendez-vous.`,
    faq: () => [
      ['Comment visiter un bien ?', 'Cliquez sur « Demander une visite » sur l’annonce. Nous vous contactons pour convenir d’un rendez-vous.'],
      ['Le loyer inclut-il les charges ?', 'Les conditions sont précisées dans la description de chaque annonce.'],
      ['Je suis propriétaire, puis-je confier mon bien ?', 'Oui, via la page Propriétaires : nous mettons votre bien en ligne et gérons les demandes.'],
    ],
  },
  {
    key: 'maison-a-vendre', module: 'apartments', listing: 'sale', property: 'maison', listPath: '/immobilier?type=vendre&property=maison', cta: 'Voir les maisons à vendre',
    title: (c) => `Maison à vendre à ${c}`, h1: (c) => `Maisons et villas à vendre à ${c}`,
    description: (c) => `Maisons et villas à vendre à ${c} : prix, surface, chambres et quartier. Visite sur rendez-vous.`,
    intro: (c) => `Parcourez les maisons et villas à vendre à ${c}. Chaque annonce donne le prix, la surface, le nombre de chambres et le quartier. Demandez une visite, nous organisons le rendez-vous.`,
    faq: () => [
      ['Les titres de propriété sont-ils vérifiés ?', 'Posez la question lors de la visite : nous précisons la situation de chaque bien avant toute décision.'],
      ['Puis-je visiter plusieurs biens le même jour ?', 'Oui, indiquez vos préférences et nous regroupons les visites.'],
      ['Pouvez-vous chercher un bien pour moi ?', 'Oui, décrivez votre besoin (budget, quartier, chambres) via le formulaire de contact.'],
    ],
  },
  {
    key: 'terrain-a-vendre', module: 'apartments', listing: 'sale', property: 'terrain', listPath: '/immobilier?type=vendre&property=terrain', cta: 'Voir les terrains à vendre',
    title: (c) => `Terrain à vendre à ${c}`, h1: (c) => `Terrains à vendre à ${c}`,
    description: (c) => `Terrains à vendre à ${c} : surface, quartier et prix affichés. Visite sur rendez-vous.`,
    intro: (c) => `Découvrez les terrains à vendre à ${c} avec leur surface, leur quartier et leur prix. Demandez une visite : nous vous accompagnons sur place.`,
    faq: () => [
      ['Quelles informations sont indiquées ?', 'La surface, le quartier, le prix et une description du terrain.'],
      ['Comment visiter un terrain ?', 'Utilisez « Demander une visite » sur l’annonce et nous fixons un rendez-vous sur place.'],
      ['Puis-je confier mon terrain pour la vente ?', 'Oui, via la page Propriétaires.'],
    ],
  },
];

export function resolveService(slug: string, tenant: Tenant): Service | null {
  if (!tenant.city) return null;
  const city = slugify(tenant.city);
  const svc = SERVICES.find((s) => `${s.key}-${city}` === slug);
  return svc && tenant.modules.includes(svc.module) ? svc : null;
}
export const seoSlugs = (tenant: Tenant) =>
  tenant.city ? SERVICES.filter((s) => tenant.modules.includes(s.module)).map((s) => ({ s, slug: `${s.key}-${slugify(tenant.city!)}` })) : [];
