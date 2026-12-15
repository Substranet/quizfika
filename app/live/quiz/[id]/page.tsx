import type { Metadata } from "next";
import { Suspense } from "react";
import { QuizEditorRoute } from "@/components/live/quiz-editor";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Redigera quiz", "Edit quiz") };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-center text-muted">Quizfika</p>}>
      <QuizEditorRoute params={params} />
    </Suspense>
  );
}
