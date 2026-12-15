import type { Metadata } from "next";
import { HistoryView } from "@/components/history-view";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Mina resultat", "My scores") };

export default function Page() {
  return <HistoryView />;
}
