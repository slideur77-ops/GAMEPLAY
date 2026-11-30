# Réglages Supabase faits à la main

Ces réglages se font dans le tableau de bord de Supabase : ils ne sont pas dans le code ni dans les migrations.

## Email de confirmation
- **État actuel** : l'email par défaut de Supabase (en anglais) est utilisé. Supabase n'autorise à modifier les emails qu'avec un serveur d'envoi personnel (**Authentication → Emails → Set up SMTP**). Le serveur gratuit de Supabase n'envoie que quelques emails par heure : si une inscription de test ne reçoit rien, attendre avant de réessayer.
- Le modèle ci-dessous est prêt pour le jour où un SMTP sera branché. Le mot de passe du SMTP reste dans Supabase, jamais dans le code.
- Fichier : `email-confirmation.html` (aux couleurs de GAMEPLAY, compatible Gmail, Outlook et mobile).
- Où : Supabase → **Authentication** → **Emails** (ou **Email Templates**) → **Confirm signup**.
- **Subject** : `Confirme ton email · GAMEPLAY`
- **Body** : coller tout le contenu du fichier, puis **Save**.
- `{{ .ConfirmationURL }}` est remplacé par Supabase par le vrai lien : ne pas le modifier.
- Les couleurs sont écrites en dur ici, car un email ne peut pas lire les tokens de `app/globals.css`. Ce sont les mêmes valeurs (DESIGN.md).

## URL et confirmation
- **Authentication → URL Configuration** : Site URL `https://gameplay-blue.vercel.app`, Redirect URLs `https://gameplay-blue.vercel.app/**` et `http://localhost:3000/**`.
- **Authentication → Sign In / Providers → Email** : « Confirm email » activé.
