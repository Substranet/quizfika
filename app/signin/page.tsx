import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Logga in", "Sign in") };

export default function Page() {
  return <AuthForm mode="signin" />;
}
