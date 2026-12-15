import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Skapa konto", "Create account") };

export default function Page() {
  return <AuthForm mode="signup" />;
}
