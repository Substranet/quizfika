import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import { one } from "@/lib/format";
import { safeNextPath } from "@/lib/safe-next";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Logga in", "Sign in") };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = one(params.next);
  return <AuthForm mode="signin" nextPath={requested ? safeNextPath(requested, "/") : "/"} />;
}
