export type SiteLocale = "sv" | "en";

/** Swedish by default. Set NEXT_PUBLIC_SITE_LOCALE=en for the future English site. */
export function siteLocale(): SiteLocale {
  return process.env.NEXT_PUBLIC_SITE_LOCALE === "en" ? "en" : "sv";
}

export function pageTitle(swedish: string, english: string): string {
  return siteLocale() === "sv" ? swedish : english;
}

export function siteCopy() {
  if (siteLocale() === "sv") {
    return {
      htmlLang: "sv",
      description:
        "En lekfull fikapaus med tio frågor. Allmänbildning, vetenskap, historia, sport och nöje, på svenska.",
      ogLocale: "sv_SE",
      metadataBase: "https://quizfika.se",
    };
  }
  return {
    htmlLang: "en",
    description: "A warm little trivia break. Ten questions, a cup of coffee, and a leaderboard.",
    ogLocale: "en_US",
    metadataBase: "https://quizfika.com",
  };
}
