import type { Metadata } from "next";
import { HostHub } from "@/components/live/host-hub";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Livequiz", "Live quiz") };

export default function Page() {
  return <HostHub />;
}
