import type { Metadata } from "next";
import SignUpForm from "@/components/SignUpForm";

export const metadata: Metadata = {
  title: "Inscription",
};

export default function SignUpPage() {
  return (
    <>
      <h1 className="mt-6 text-display font-extrabold text-foreground lg:mt-0">Crée ton compte</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Ton pseudo sera visible sur ton tableau de bord.
      </p>
      <SignUpForm />
    </>
  );
}
