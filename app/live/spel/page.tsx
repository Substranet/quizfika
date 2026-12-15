import type { Metadata } from "next";
import { GameList } from "@/components/live/game-list";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Mina spel", "My games") };

export default function Page() {
  return <GameList />;
}
