import type { Metadata } from "next";
import { AccountSettings } from "@/components/account-settings";
import { pageTitle } from "@/lib/site";

export const metadata: Metadata = { title: pageTitle("Mitt konto", "My account") };

export default function Page() {
  return <AccountSettings />;
}
