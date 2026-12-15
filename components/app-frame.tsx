import { cookies } from "next/headers";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export async function AppFrame({ children }: { children: React.ReactNode }) {
  const jar = await cookies();
  const locale = jar.get("quizfika-locale")?.value === "sv" ? "sv" : "en";

  return (
    <Providers initialLocale={locale}>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </Providers>
  );
}
