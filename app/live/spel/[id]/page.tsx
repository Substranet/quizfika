import type { Metadata } from "next";
import { Suspense } from "react";
import { GameDetailView } from "@/components/live/game-detail";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Spelresultat", "Game results") };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <GameDetailView params={params} />
    </Suspense>
  );
}
