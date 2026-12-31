import type { Metadata } from "next";
import { ActionForm } from "@/components/admin/ActionForm";
import { Labelled, control } from "@/components/admin/ui";
import { Logo } from "@/components/site/Logo";
import { login } from "../actions";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="mx-auto max-w-sm px-5 py-20">
      <Logo priority />
      <h1 className="mb-8 mt-10 text-3xl font-bold tracking-tight">Program admin</h1>
      <ActionForm action={login} submit="Sign in" className="space-y-5">
        <Labelled label="Email address"><input name="email" type="email" required autoComplete="username" className={control} /></Labelled>
        <Labelled label="Password"><input name="password" type="password" required autoComplete="current-password" className={control} /></Labelled>
      </ActionForm>
    </main>
  );
}
