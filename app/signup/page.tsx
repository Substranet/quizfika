import { redirect } from "next/navigation";
import { one } from "@/lib/format";
import { safeNextPath, SIGNUP_PATH } from "@/lib/safe-next";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = one(params.next);
  const target = next ? `${SIGNUP_PATH}?next=${encodeURIComponent(safeNextPath(next))}` : SIGNUP_PATH;
  redirect(target);
}
