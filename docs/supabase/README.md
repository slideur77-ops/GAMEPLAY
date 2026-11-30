# Réglages Supabase faits à la main

Ces réglages se font dans le tableau de bord de Supabase : ils ne sont pas dans le code ni dans les migrations.

## Email de confirmation
- Fichier : `email-confirmation.html` (aux couleurs de GAMEPLAY, compatible Gmail, Outlook et mobile).
- Où : Supabase → **Authentication** → **Emails** (ou **Email Templates**) → **Confirm signup**.
- **Subject** : `Confirme ton email · GAMEPLAY`
- **Body** : coller tout le contenu du fichier, puis **Save**.
- `{{ .ConfirmationURL }}` est remplacé par Supabase par le vrai lien : ne pas le modifier.
- Les couleurs sont écrites en dur ici, car un email ne peut pas lire les tokens de `app/globals.css`. Ce sont les mêmes valeurs (DESIGN.md).

## URL et confirmation
- **Authentication → URL Configuration** : Site URL `https://gameplay-blue.vercel.app`, Redirect URLs `https://gameplay-blue.vercel.app/**` et `http://localhost:3000/**`.
- **Authentication → Sign In / Providers → Email** : « Confirm email » activé.
