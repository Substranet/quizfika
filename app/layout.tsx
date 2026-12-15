import type { Metadata } from "next";
import { Fraunces, Outfit } from "next/font/google";
import { Suspense } from "react";
import { AppFrame } from "@/components/app-frame";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin", "latin-ext"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  variable: "--font-fraunces",
  display: "swap",
});

const themeScript = `(() => {
  try {
    var match = document.cookie.match(/(?:^|; )quizfika-theme=(light|dark)/);
    var theme = match ? match[1] : localStorage.getItem("quizfika-theme");
    if (theme !== "light" && theme !== "dark") {
      theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    if (theme === "dark") document.documentElement.classList.add("dark");
  } catch (error) {}
})();`;

export const metadata: Metadata = {
  title: {
    default: "Quizfika",
    template: "%s · Quizfika",
  },
  description: "A warm little trivia break. Ten questions, a cup of coffee, and a leaderboard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${outfit.variable} ${fraunces.variable} h-full`}>
      <body className="flex min-h-full flex-col font-sans text-ink antialiased">
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <Suspense fallback={<div className="px-4 py-6 font-serif text-3xl">Quizfika</div>}>
          <AppFrame>{children}</AppFrame>
        </Suspense>
      </body>
    </html>
  );
}
