-- ÉTAPE FINALE du mode « serveur ». À exécuter UNIQUEMENT quand :
--  1. SUPABASE_SERVICE_ROLE_KEY est ajoutée sur Vercel,
--  2. NEXT_PUBLIC_FORMS_SERVER=1 est défini sur Vercel,
--  3. le site redéployé accepte bien une réservation et une demande de test.
-- Effet : plus personne ne peut écrire directement dans la base avec la clé publique ;
-- tout passe par /api/submit (anti-robot Turnstile + limites + validation).
revoke insert on public.bookings, public.leads from anon;

-- Pour annuler :
-- grant insert on public.bookings, public.leads to anon;
