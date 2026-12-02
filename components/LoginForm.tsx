"use client";

import Link from "next/link";
import {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { MailIcon } from "@/components/icons";
import PasswordInput from "@/components/PasswordInput";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { signIn } from "@/lib/actions/auth";
import type { FieldErrors, FormState, SignInField } from "@/lib/types";
import {
  SIGN_IN_FIELDS,
  firstInvalidField,
  parseSignInForm,
  validateSignIn,
} from "@/lib/validation";

const initialState: FormState<SignInField> = { fieldErrors: {} };

function focusField(form: HTMLFormElement | null, name: string) {
  const field = form?.elements.namedItem(name);
  if (field instanceof HTMLInputElement) field.focus();
}

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);
  // Erreurs trouvées dans le navigateur, avant l'envoi au serveur
  const [clientErrors, setClientErrors] =
    useState<FieldErrors<SignInField> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Si le serveur refuse un champ, le curseur y va
  useEffect(() => {
    const field = firstInvalidField(SIGN_IN_FIELDS, state.fieldErrors);
    if (field) focusField(formRef.current, field);
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // On envoie nous-mêmes le formulaire : ce que tu as tapé reste dans les champs en cas d'erreur
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const errors = validateSignIn(parseSignInForm(formData));
    const invalidField = firstInvalidField(SIGN_IN_FIELDS, errors);
    if (invalidField) {
      setClientErrors(errors);
      focusField(form, invalidField);
      return;
    }

    setClientErrors(null);
    startTransition(() => formAction(formData));
  }

  // Pendant l'envoi, les anciennes erreurs du serveur sont cachées
  const errors = clientErrors ?? (pending ? {} : state.fieldErrors);
  const formError = clientErrors || pending ? undefined : state.formError;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="mt-6 flex flex-1 flex-col lg:flex-none"
    >
      <div className="flex flex-col gap-5">
        <Input
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="ton@email.fr"
          required
          icon={<MailIcon className="size-5" />}
          error={errors.email}
        />
        {/* R15 (F8) : bouton œil pour vérifier ce qu'on a tapé */}
        <PasswordInput
          name="password"
          label="Mot de passe"
          autoComplete="current-password"
          required
          error={errors.password}
        />
      </div>

      {/* Mobile : le bouton reste en bas de l'écran. Desktop : juste sous les champs. */}
      <div className="mt-auto flex flex-col gap-4 pt-8 lg:mt-6 lg:pt-0">
        {formError && (
          <p role="alert" className="text-center text-sm text-danger-text">
            {formError}
          </p>
        )}
        <Button type="submit" disabled={pending} className="min-h-12 w-full">
          {pending ? "Connexion…" : "Se connecter"}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link
            href="/signup"
            className="rounded-sm font-semibold text-accent-text underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            Créer un compte
          </Link>
        </p>
      </div>
    </form>
  );
}
