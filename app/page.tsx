import { Suspense } from "react";
import { HomeSetup } from "@/components/home-setup";

export default function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<div className="px-4 py-16 text-center text-muted">Quizfika</div>}>
      <HomeSetup searchParams={searchParams} />
    </Suspense>
  );
}
