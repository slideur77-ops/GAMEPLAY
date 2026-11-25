import type { Metadata } from "next";
import SignUpForm from "@/components/SignUpForm";

export const metadata: Metadata = {
  title: "Inscription",
};

export default function SignUpPage() {
  return (
    <>
      <h1 className="mt-8 text-3xl font-semibold text-foreground">Inscription</h1>
      <SignUpForm />
    </>
  );
}
