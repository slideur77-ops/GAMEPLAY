"use server";

import type { AuthError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { FormState, SignInField, SignUpField } from "@/lib/types";
import {
  parseSignInForm,
  parseSignUpForm,
  validateSignIn,
  validateSignUp,
} from "@/lib/validation";

// Server Actions des comptes : elles tournent sur le serveur, jamais dans le navigateur.
// Les champs sont revérifiés ici, même s'ils l'ont déjà été à l'écran.

const USERNAME_TAKEN = "Ce pseudo est déjà pris";
const GENERIC_ERROR = "Une erreur est survenue. Réessaie dans un instant.";
const RATE_LIMIT_ERROR = "Trop de tentatives. Réessaie dans quelques minutes.";

// Fin d'inscription, la même réponse que l'email soit nouveau ou déjà inscrit (audit de sécurité) :
// l'écran ne doit jamais révéler si une adresse a un compte.
const SIGN_UP_DONE =
  "Presque fini : ouvre l'email de confirmation envoyé à cette adresse, puis connecte-toi. Si tu as déjà un compte, connecte-toi directement.";

// Message renvoyé par Supabase quand le déclencheur refuse de créer le profil
// (voir supabase/migrations/20261125210555_auth_profiles.sql). Les champs ont déjà été vérifiés
// et le pseudo était libre juste avant : la seule cause restante est un pseudo pris
// entre-temps (deux inscriptions avec le même pseudo à la même seconde).
const PROFILE_TRIGGER_ERROR = "Database error saving new user";

function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}

function isRateLimited(error: AuthError): boolean {
  return (
    error.code === "over_request_rate_limit" ||
    error.code === "over_email_send_rate_limit"
  );
}

// Traduit en français les refus de Supabase à l'inscription
function signUpErrorState(error: AuthError): FormState<SignUpField> {
  if (error.message.includes(PROFILE_TRIGGER_ERROR)) {
    return { fieldErrors: { username: USERNAME_TAKEN } };
  }
  // Email déjà inscrit : même message qu'une inscription réussie, pour ne pas le révéler
  if (error.code === "user_already_exists" || error.code === "email_exists") {
    return { fieldErrors: {}, formError: SIGN_UP_DONE };
  }
  if (error.code === "email_address_invalid") {
    return { fieldErrors: { email: "Cet email n'est pas valide" } };
  }
  if (error.code === "weak_password") {
    return {
      fieldErrors: { password: "Ce mot de passe est trop faible, choisis-en un autre" },
    };
  }
  if (isRateLimited(error)) {
    return { fieldErrors: {}, formError: RATE_LIMIT_ERROR };
  }
  return { fieldErrors: {}, formError: GENERIC_ERROR };
}

export async function signUp(
  _previousState: FormState<SignUpField>,
  formData: FormData,
): Promise<FormState<SignUpField>> {
  const values = parseSignUpForm(formData);
  const fieldErrors = validateSignUp(values);
  if (hasErrors(fieldErrors)) {
    return { fieldErrors };
  }

  const supabase = await createClient();

  // 1. Le pseudo est-il libre ? On vérifie AVANT de créer le compte.
  const { data: isAvailable, error: availabilityError } = await supabase.rpc(
    "is_username_available",
    { username_to_check: values.username },
  );
  if (availabilityError) {
    return { fieldErrors: {}, formError: GENERIC_ERROR };
  }
  if (isAvailable !== true) {
    return { fieldErrors: { username: USERNAME_TAKEN } };
  }

  // 2. Création du compte. Le pseudo part avec : le déclencheur crée le profil avec.
  const { data, error } = await supabase.auth.signUp({
    email: values.email,
    password: values.password,
    options: { data: { username: values.username } },
  });
  if (error) {
    return signUpErrorState(error);
  }

  // Sans session : la confirmation d'email est active dans Supabase. Avec la confirmation active,
  // Supabase répond aussi sans session (et sans erreur) quand l'email est déjà inscrit : même message.
  if (!data.session) {
    return { fieldErrors: {}, formError: SIGN_UP_DONE };
  }

  // En dehors de tout try/catch : redirect() fonctionne en lançant une erreur spéciale
  redirect("/dashboard");
}

export async function signIn(
  _previousState: FormState<SignInField>,
  formData: FormData,
): Promise<FormState<SignInField>> {
  const values = parseSignInForm(formData);
  const fieldErrors = validateSignIn(values);
  if (hasErrors(fieldErrors)) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: values.email,
    password: values.password,
  });

  if (error) {
    if (error.code === "invalid_credentials") {
      return { fieldErrors: {}, formError: "Email ou mot de passe incorrect" };
    }
    if (error.code === "email_not_confirmed") {
      return {
        fieldErrors: {},
        formError: "Confirme ton email avant de te connecter",
      };
    }
    if (isRateLimited(error)) {
      return { fieldErrors: {}, formError: RATE_LIMIT_ERROR };
    }
    return { fieldErrors: {}, formError: GENERIC_ERROR };
  }

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  // « local » : déconnecte seulement cet appareil, pas les autres
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
