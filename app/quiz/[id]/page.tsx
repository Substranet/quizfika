import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizPlayer } from "@/components/quiz-player";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Quiz", "Quiz") };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <QuizPlayer params={params} />
    </Suspense>
  );
}
