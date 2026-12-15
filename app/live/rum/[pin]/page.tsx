import type { Metadata } from "next";
import { Suspense } from "react";
import { HostRoom } from "@/components/live/host-room";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Värd", "Host") };

export default function Page({ params }: { params: Promise<{ pin: string }> }) {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <HostRoom params={params} />
    </Suspense>
  );
}
