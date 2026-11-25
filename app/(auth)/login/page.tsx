import type { Metadata } from "next";
import LoginForm from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Connexion",
};

export default function LoginPage() {
  return (
    <>
      <h1 className="mt-8 text-3xl font-semibold text-foreground">Connexion</h1>
      <LoginForm />
    </>
  );
}
