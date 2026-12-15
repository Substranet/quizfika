import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteLocale } from "@/lib/site";

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <Providers initialLocale={siteLocale()}>
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
    </Providers>
  );
}
