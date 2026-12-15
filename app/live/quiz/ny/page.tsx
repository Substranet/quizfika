import type { Metadata } from "next";
import { QuizEditor } from "@/components/live/quiz-editor";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Nytt quiz", "New quiz") };

export default function Page() {
  return <QuizEditor quizId="ny" />;
}
