import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView } from "@/components/results-view";

export const metadata: Metadata = { title: "Results" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <ResultsView params={params} />
    </Suspense>
  );
}
