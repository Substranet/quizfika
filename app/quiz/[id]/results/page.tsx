import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultsView } from "@/components/results-view";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Resultat", "Results") };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <ResultsView params={params} />
    </Suspense>
  );
}
