import { CookieBanner } from "@/components/cookie-banner";
import { Providers } from "@/components/providers";
import { StageBackground } from "@/components/show/stage-background";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TermsGate } from "@/components/terms-gate";
import { siteLocale } from "@/lib/site";

export function AppFrame({ children }: { children: React.ReactNode }) {
  return (
    <Providers initialLocale={siteLocale()}>
      <StageBackground />
      <SiteHeader />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <CookieBanner />
      <TermsGate />
    </Providers>
  );
}
