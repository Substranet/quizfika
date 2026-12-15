import type { Metadata } from "next";
import { CreateAccountForm } from "@/components/create-account-form";
import { one } from "@/lib/format";
import { safeNextPath } from "@/lib/safe-next";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Skapa eget quiz", "Create your own quiz") };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return <CreateAccountForm nextPath={safeNextPath(one(params.next))} />;
}
