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
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { signUp } from "@/lib/actions/auth";
import {
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
} from "@/lib/constants";
import type { FieldErrors, FormState, SignUpField } from "@/lib/types";
import {
  SIGN_UP_FIELDS,
  firstInvalidField,
  parseSignUpForm,
  validateSignUp,
} from "@/lib/validation";

const initialState: FormState<SignUpField> = { fieldErrors: {} };

function focusField(form: HTMLFormElement | null, name: string) {
  const field = form?.elements.namedItem(name);
  if (field instanceof HTMLInputElement) field.focus();
}

export default function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, initialState);
  // Erreurs trouvées dans le navigateur, avant l'envoi au serveur
  const [clientErrors, setClientErrors] =
    useState<FieldErrors<SignUpField> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Si le serveur refuse un champ (ex. « Ce pseudo est déjà pris »), le curseur y va
  useEffect(() => {
    const field = firstInvalidField(SIGN_UP_FIELDS, state.fieldErrors);
    if (field) focusField(formRef.current, field);
  }, [state]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // On envoie nous-mêmes le formulaire : ce que tu as tapé reste dans les champs en cas d'erreur
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    const errors = validateSignUp(parseSignUpForm(formData));
    const invalidField = firstInvalidField(SIGN_UP_FIELDS, errors);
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
      className="mt-8 flex flex-1 flex-col"
    >
      <div className="flex flex-col gap-6">
        <Input
          name="username"
          label="Pseudo"
          autoComplete="nickname"
          placeholder="matteo"
          maxLength={USERNAME_MAX_LENGTH}
          required
          hint={`${USERNAME_MIN_LENGTH} à ${USERNAME_MAX_LENGTH} caractères`}
          error={errors.username}
        />
        <Input
          name="email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="matteo@exemple.com"
          required
          error={errors.email}
        />
        <Input
          name="password"
          type="password"
          label="Mot de passe"
          autoComplete="new-password"
          required
          hint={`${PASSWORD_MIN_LENGTH} caractères minimum`}
          error={errors.password}
        />
      </div>

      <div className="mt-auto flex flex-col gap-4 pt-8 md:mt-8">
        {formError && (
          <p role="alert" className="text-center text-sm text-danger-text">
            {formError}
          </p>
        )}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Création du compte…" : "Créer mon compte"}
        </Button>
        <p className="text-center text-base text-muted-foreground">
          Déjà un compte ?{" "}
          <Link
            href="/login"
            className="rounded-sm font-semibold text-accent-text underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-text"
          >
            Se connecter
          </Link>
        </p>
      </div>
    </form>
  );
}
