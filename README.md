# Plateforme multi-secteurs (voitures + meublés)

Next.js 15 + Supabase. Un seul code, plusieurs clients : chaque client est une ligne de la table `tenants`.

## Démarrer en local
```bash
cp .env.example .env.local   # puis collez la clé publishable Supabase
npm install
npm run dev                  # http://localhost:3000
```
Espace gestion : `/admin` (compte Supabase Auth rattaché au client via `tenant_members`).

## Déployer (Vercel)
1. Importer le dépôt GitHub dans Vercel.
2. Variables d'environnement : celles de `.env.example`.
3. Déployer. Ajouter ensuite le domaine du client.

## Ajouter un nouveau client (duplication)
Dans Supabase > SQL Editor :
```sql
with t as (
  insert into public.tenants (slug, name, tagline, city, country, whatsapp, primary_color, modules)
  values ('nom-client', 'Nom du client', 'Son slogan', 'Cotonou', 'Bénin', '229XXXXXXXX', '#0F766E',
          array['rent','sale','order','apartments'])
  returning id)
insert into public.tenant_members (tenant_id, user_id, role)
select t.id, '<UUID_UTILISATEUR_AUTH>'::uuid, 'owner' from t;
```
Créez d'abord l'utilisateur (Authentication > Users). Puis déployez un nouveau projet Vercel
avec `NEXT_PUBLIC_TENANT_SLUG=nom-client`. Le client gère tout depuis `/admin`.

## Sécurité (déjà en place côté base)
- RLS sur toutes les tables ; le public lit les annonces et crée des réservations « en attente » et des demandes.
- Seuls les membres d'un client modifient ses données ; seul le `owner` change les réglages et l'équipe.
- Seules les réservations « confirmées » bloquent les dates ; les chevauchements sont refusés par la base.
- Photos : bucket `media`, dossier = identifiant du client ; écriture réservée à ses membres.

## Section Immobilier (`/immobilier`)
Une seule section, trois types d'annonce : **Meublés** (réservation par dates), **À louer** (loyer mensuel, demande de visite) et **À vendre** (maisons, villas, terrains, bureaux ; demande de visite).
Elle utilise la table `apartments` (module `apartments`). Les anciens liens `/appartements` redirigent vers `/immobilier`.

## Propriétaires / bailleurs
- Page publique `/proprietaires` : un propriétaire présente son bien (logement, terrain, véhicule). La demande arrive dans `/admin/leads`.
- `/admin/owners` : fichier interne des propriétaires (contact, commission). Rattachez-les à chaque bien depuis sa fiche. Jamais visible sur le site (table `owners` fermée au public).

## SEO local et fiche Google
- Pages locales automatiques `/{service}-{ville}` (location voiture, voiture à vendre, import, meublé, logement à louer, maison et terrain à vendre) avec FAQ et données structurées.
- Fiche établissement dans `/admin/settings` (adresse, horaires, liens Maps, avis, réseaux).
- Guide complet : `GUIDE-FICHE-GOOGLE.md`.

## Anti-spam des formulaires

**Niveau 1 : actif dès maintenant (rien à configurer)**
- Piège invisible (champ caché) et délai minimum de remplissage.
- Base de données : maximum 3 demandes par heure et par numéro de téléphone, et 10 par 10 minutes (40 par jour) par adresse IP. Limites d'IP larges exprès : les réseaux mobiles partagent souvent la même IP.
- Refus des messages contenant plus de 2 liens et des noms contenant un lien.

**Niveau 2 : mode serveur + Turnstile (recommandé avant une vraie promotion du site)**
Les formulaires passent par `/api/submit` : vérification anti-robot Cloudflare Turnstile, validation stricte, prix recalculé côté serveur, limites par vraie IP.
1. Cloudflare > Turnstile (gratuit) > ajouter un site > récupérer la clé de site et la clé secrète.
2. Supabase > Settings > API : copier la clé `service_role` (secrète).
3. Vercel > Environment Variables : `SUPABASE_SERVICE_ROLE_KEY`, `TURNSTILE_SECRET_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_FORMS_SERVER=1`. Redéployer.
4. Tester une réservation et une demande de contact.
5. Seulement ensuite, exécuter `supabase/lock-anon-inserts.sql` dans Supabase (SQL Editor). Il interdit les écritures directes avec la clé publique : tout passe alors par le serveur.

Ne mettez jamais la clé `service_role` dans un fichier du dépôt ni dans une variable `NEXT_PUBLIC_`.

## À prévoir ensuite
Paiement Mobile Money (CinetPay), tarifs dégressifs, avis clients, fiche Google (données LocalBusiness déjà exposées).
