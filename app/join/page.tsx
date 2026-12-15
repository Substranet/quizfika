import { redirect } from "next/navigation";
import { one } from "@/lib/format";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const pin = one((await searchParams).pin)?.trim() ?? "";
  redirect(/^\d{6}$/.test(pin) ? `/spela/${pin}` : "/live");
}
