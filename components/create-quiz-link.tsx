"use client";

import Link from "next/link";
import { useApp } from "@/components/providers";
import { createQuizHref } from "@/lib/safe-next";

export function CreateQuizLink({ className }: { className?: string }) {
  const { messages: t, user } = useApp();
  const href = createQuizHref(Boolean(user && !user.isGuest));
  return (
    <Link href={href} className={className}>
      {t.createQuiz}
    </Link>
  );
}
