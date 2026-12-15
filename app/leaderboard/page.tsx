import type { Metadata } from "next";
import { Suspense } from "react";
import { LeaderboardView } from "@/components/leaderboard-view";

export const metadata: Metadata = { title: "Leaderboard" };

export default function Page() {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <LeaderboardView />
    </Suspense>
  );
}
