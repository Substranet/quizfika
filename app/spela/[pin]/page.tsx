import type { Metadata } from "next";
import { Suspense } from "react";
import { PlayerRoom } from "@/components/live/player-room";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Spela", "Play") };

export default function Page({ params }: { params: Promise<{ pin: string }> }) {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <PlayerRoom params={params} />
    </Suspense>
  );
}
