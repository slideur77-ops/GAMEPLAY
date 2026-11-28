import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Connexion",
};

export default function LoginPage() {
  return (
    <>
      <h1 className="mt-6 text-display font-extrabold text-foreground lg:mt-0">Bon retour&nbsp;!</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Connecte-toi pour retrouver ta bibliothèque.
      </p>
      <LoginForm />
    </>
  );
}
