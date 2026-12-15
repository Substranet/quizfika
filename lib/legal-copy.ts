import { filled, legal } from "@/lib/legal";
import type { SiteLocale } from "@/lib/site";

export type LegalSection = {
  id: string;
  heading: string;
  paragraphs: string[];
};

export type CookieRow = {
  name: string;
  category: string;
  purpose: string;
  lifetime: string;
};

function pick(locale: SiteLocale, swedish: string, english: string): string {
  return locale === "sv" ? swedish : english;
}

export function updatedLabel(locale: SiteLocale): string {
  return legal.updatedLabel[locale];
}

export function identityParagraphs(locale: SiteLocale): string[] {
  const name = legal.controllerName;
  const email = legal.contactEmail;
  const city = filled(legal.city);
  const orgNumber = filled(legal.orgNumber);
  const address = filled(legal.address);
  const place = city ? pick(locale, ` i ${city}`, ` in ${city}`) : "";
  const lines = [
    pick(
      locale,
      `Quizfika drivs som ett privat projekt av ${name}, privatperson${place}.`,
      `Quizfika is run as a private project by ${name}, a private individual${place}.`,
    ),
    pick(
      locale,
      `${name} tillhandahåller tjänsten och är personuppgiftsansvarig.`,
      `${name} provides the service and is the data controller.`,
    ),
  ];
  if (!orgNumber) {
    lines.push(
      pick(
        locale,
        "Det finns inget bolag och inget organisationsnummer.",
        "There is no company and no organisation number.",
      ),
    );
  } else {
    lines.push(pick(locale, `Organisationsnummer: ${orgNumber}.`, `Organisation number: ${orgNumber}.`));
  }
  if (address) {
    lines.push(pick(locale, `Adress: ${address}.`, `Address: ${address}.`));
  }
  lines.push(pick(locale, `Kontakt: ${email}.`, `Contact: ${email}.`));
  return lines;
}

export function termsDocument(locale: SiteLocale): { title: string; intro: string; sections: LegalSection[] } {
  const name = legal.controllerName;
  return {
    title: pick(locale, "Användarvillkor", "Terms of use"),
    intro: pick(
      locale,
      "Texten är en mall. Uppgifter inom hakparentes fylls i av den som driver Quizfika, och texten bör läsas av den personen eller en jurist innan den används som slutliga villkor.",
      "This text is a template. Details in square brackets are filled in by the person who runs Quizfika, and the text should be reviewed by that person or a lawyer before it is treated as final.",
    ),
    sections: [
      {
        id: "vem",
        heading: pick(locale, "Vem som driver tjänsten", "Who runs the service"),
        paragraphs: identityParagraphs(locale),
      },
      {
        id: "tjansten",
        heading: pick(locale, "Tjänsten", "The service"),
        paragraphs: [
          pick(
            locale,
            "Quizfika är ett gratis frågespel på webben. Du kan spela ensam, gå med i ett rum med en pinkod, eller skapa egna quiz om du har ett konto.",
            "Quizfika is a free quiz on the web. You can play alone, join a room with a PIN, or create your own quizzes if you have an account.",
          ),
          pick(
            locale,
            "Tjänsten ges i befintligt skick. Ett privat projekt kan ändras, pausas eller avslutas.",
            "The service is provided as it is. A private project may change, pause, or end.",
          ),
        ],
      },
      {
        id: "konto",
        heading: pick(locale, "Konto", "Account"),
        paragraphs: [
          pick(
            locale,
            "För att skapa egna quiz behöver du ett konto. Det är gratis. Du anger namn, e-post och lösenord, och bekräftar att du är minst 13 år.",
            "To create your own quizzes you need an account. It is free. You enter a name, email, and password, and confirm that you are at least 13.",
          ),
          pick(
            locale,
            "Du ansvarar för att hålla lösenordet för dig själv. Skapa inte ett konto åt någon annan utan att den personen själv godkänner villkoren.",
            "You are responsible for keeping the password to yourself. Do not create an account for someone else unless that person accepts the terms themselves.",
          ),
        ],
      },
      {
        id: "epost",
        heading: pick(locale, "E-post", "Email"),
        paragraphs: [
          pick(
            locale,
            "E-postadressen används bara för kontot: inloggning och nödvändiga meddelanden om tjänsten, till exempel ett lösenordsbyte. Quizfika skickar inte nyhetsbrev, erbjudanden eller annan marknadsföring.",
            "The email address is used only for the account: sign-in and essential service messages, such as a password reset. Quizfika does not send newsletters, offers, or other marketing.",
          ),
        ],
      },
      {
        id: "samtycke",
        heading: pick(locale, "Villkor och integritet", "Terms and privacy"),
        paragraphs: [
          pick(
            locale,
            "Ett konto skapas bara om du godkänner användarvillkoren och bekräftar att du har läst integritetspolicyn. Båda rutorna är obligatoriska och är inte förkryssade. Du bekräftar också att du är minst 13 år.",
            "An account is created only if you accept the terms of use and confirm that you have read the privacy policy. Both boxes are required and start unticked. You also confirm that you are at least 13.",
          ),
        ],
      },
      {
        id: "innehal",
        heading: pick(locale, "Ditt innehåll", "Your content"),
        paragraphs: [
          pick(
            locale,
            "Quiz, frågor och svar som du skriver är ditt innehåll. Du ansvarar för att du har rätt att publicera det, att det är lagligt, och att det inte gör intrång i någon annans rätt.",
            "Quizzes, questions, and answers you write are your content. You are responsible for having the right to publish them, for their legality, and for not infringing anyone else's rights.",
          ),
          pick(
            locale,
            "Lägg inte in andra personers personuppgifter, upphovsrättsskyddat material du inte får använda, hot, trakasserier, hat, eller annat som bryter mot svensk lag.",
            "Do not post other people's personal data, copyrighted material you may not use, threats, harassment, hate, or anything else that breaks Swedish law.",
          ),
        ],
      },
      {
        id: "anvandning",
        heading: pick(locale, "Tillåten användning", "Acceptable use"),
        paragraphs: [
          pick(
            locale,
            "Använd tjänsten som frågesport. Stör inte andras spel, försök inte ta dig in i andras konton, och överbelasta inte tjänsten. Smeknamn i ett rum följer samma regler.",
            "Use the service as a quiz. Do not disrupt other people's games, try to access other accounts, or overload the service. Nicknames in a room follow the same rules.",
          ),
        ],
      },
      {
        id: "borttagning",
        heading: pick(locale, "Borttagning", "Removal"),
        paragraphs: [
          pick(
            locale,
            `${name} får ta bort quiz, frågor, rum, smeknamn och konton som bryter mot villkoren eller mot lag, eller som skadar andra spelare eller tjänsten. Det kan ske utan förvarning när det behövs.`,
            `${name} may remove quizzes, questions, rooms, nicknames, and accounts that break these terms or the law, or that harm other players or the service. That can happen without notice when it is needed.`,
          ),
        ],
      },
      {
        id: "ansvar",
        heading: pick(locale, "Ansvarsbegränsning", "Limitation of liability"),
        paragraphs: [
          pick(
            locale,
            "Quizfika är ett privat projekt som tillhandahålls gratis och i befintligt skick. Frågor kan vara fel. Resultat är till för nöje, inte som underlag för beslut.",
            "Quizfika is a private project provided for free and as it is. Questions can be wrong. Results are for fun, not as a basis for decisions.",
          ),
          pick(
            locale,
            `I den utsträckning svensk lag medger det ansvarar ${name} inte för indirekt skada, förlust av data, eller för innehåll som användare har lagt in. Ansvar för uppsåt och grov vårdslöshet begränsas inte, och inte heller ansvar som inte får begränsas enligt tvingande lag.`,
            `To the extent Swedish law allows, ${name} is not liable for indirect damage, loss of data, or content posted by users. Liability for intent and gross negligence is not limited, nor is any liability that mandatory law does not allow to be limited.`,
          ),
        ],
      },
      {
        id: "lag",
        heading: pick(locale, "Svensk lag och domstol", "Swedish law and courts"),
        paragraphs: [
          pick(
            locale,
            "Svensk lag gäller för villkoren och tjänsten. En tvist prövas av svensk allmän domstol.",
            "Swedish law applies to these terms and the service. A dispute is decided by a Swedish public court.",
          ),
        ],
      },
      {
        id: "andringar",
        heading: pick(locale, "Ändringar", "Changes"),
        paragraphs: [
          pick(
            locale,
            `Villkoren kan uppdateras. Den här versionen är ${legal.termsVersion}. Om en ändring kräver ett nytt godkännande frågar vi nästa gång du använder kontot.`,
            `The terms may be updated. This version is ${legal.termsVersion}. If a change needs a new acceptance, we ask the next time you use the account.`,
          ),
        ],
      },
      {
        id: "kontakt",
        heading: pick(locale, "Kontakt", "Contact"),
        paragraphs: identityParagraphs(locale),
      },
    ],
  };
}

export function privacyDocument(locale: SiteLocale): { title: string; intro: string; sections: LegalSection[] } {
  const name = legal.controllerName;
  const email = legal.contactEmail;
  return {
    title: pick(locale, "Integritetspolicy", "Privacy policy"),
    intro: pick(
      locale,
      "Texten är en mall enligt dataskyddsförordningen (GDPR) och ska granskas av den som driver Quizfika, eller av en jurist, innan den används som slutlig policy. Uppgifter inom hakparentes är platshållare.",
      "This text is a GDPR template and should be reviewed by the person who runs Quizfika, or by a lawyer, before it is treated as final. Details in square brackets are placeholders.",
    ),
    sections: [
      {
        id: "ansvarig",
        heading: pick(locale, "Personuppgiftsansvarig", "Data controller"),
        paragraphs: identityParagraphs(locale),
      },
      {
        id: "uppgifter",
        heading: pick(locale, "Vilka uppgifter som samlas in", "What data is collected"),
        paragraphs: [
          pick(
            locale,
            "Konto: visningsnamn, e-postadress och ett hash av lösenordet. Vi ber inte om födelsedatum. Vi sparar tidpunkten då du bekräftade att du är minst 13 år.",
            "Account: display name, email address, and a hash of the password. We do not ask for a date of birth. We store the time you confirmed that you are at least 13.",
          ),
          pick(
            locale,
            "Samtycken: om och när du godkände användarvillkoren och bekräftade integritetspolicyn, och vilken version det gällde. E-postadressen används bara för kontot, inloggning och nödvändiga meddelanden om tjänsten, till exempel ett lösenordsbyte. Den används inte till utskick.",
            "Consents: whether and when you accepted the terms and acknowledged the privacy policy, and which version applied. The email address is used only for the account, sign-in, and essential service messages, such as a password reset. It is not used for mailings.",
          ),
          pick(
            locale,
            "Quiz och spel: quiz du skriver, rum du är värd för, smeknamn, poäng, svar och tider. Spelresultat från en ensam omgång sparas på kontot eller på gästsessionen.",
            "Quizzes and games: quizzes you write, rooms you host, nicknames, scores, answers, and times. Results from a solo round are stored on the account or the guest session.",
          ),
          pick(
            locale,
            "Tekniska loggar: värden kan spara IP-adress, tidpunkt och tekniska felmeddelanden under en kort tid för drift och säkerhet. Quizfika använder det inte till reklam.",
            "Technical logs: the host may store IP address, time, and technical error messages for a short period for operations and security. Quizfika does not use that for advertising.",
          ),
          pick(
            locale,
            "Kakor och lokal lagring beskrivs i kakpolicyn. Bara nödvändiga kakor används, för inloggning, live-rum och för att minnas att du stängt kakmeddelandet. Inga statistik- eller marknadsföringskakor används.",
            "Cookies and local storage are described in the cookie policy. Only necessary cookies are used, for sign-in, live rooms, and to remember that you closed the cookie notice. No statistics or marketing cookies are used.",
          ),
        ],
      },
      {
        id: "andamal",
        heading: pick(locale, "Ändamål och rättslig grund", "Purposes and legal bases"),
        paragraphs: [
          pick(
            locale,
            "Avtal (artikel 6.1 b): för att skapa kontot, låta dig skriva quiz, hålla privata rum och spara resultat du ber oss spara.",
            "Contract (Article 6.1 b): to create the account, let you write quizzes, run private rooms, and save results you ask us to keep.",
          ),
          pick(
            locale,
            "E-postadressen hör till avtalet om kontot. Den används för inloggning och för nödvändiga meddelanden om tjänsten, till exempel ett lösenordsbyte. Det finns ingen marknadsföring och därför inget samtycke till utskick.",
            "The email address belongs to the account contract. It is used for sign-in and for essential service messages, such as a password reset. There is no marketing, and so no consent for mailings.",
          ),
          pick(
            locale,
            `Berättigat intresse (artikel 6.1 f): för att hålla tjänsten säker, motverka missbruk och felsöka drift. Intresset är att ett litet privat projekt ska kunna fungera utan intrång. Du kan invända genom att skriva till ${email}.`,
            `Legitimate interest (Article 6.1 f): to keep the service secure, limit abuse, and troubleshoot operations. The interest is that a small private project can run without intrusion. You can object by writing to ${email}.`,
          ),
        ],
      },
      {
        id: "lagring",
        heading: pick(locale, "Lagringstid", "Retention"),
        paragraphs: [
          pick(
            locale,
            "Kontouppgifter, godkännande av villkoren och quiz du skrivit sparas tills du raderar kontot eller ber oss radera dem. Ensamspel som hör till kontot sparas lika länge.",
            "Account data, acceptance of the terms, and quizzes you wrote are kept until you delete the account or ask us to delete them. Solo games on the account are kept for the same time.",
          ),
          pick(
            locale,
            "Avslutade live-rum raderas automatiskt efter 12 månader, tillsammans med spelarna och svaren i de rummen. Rum som fortfarande pågår påverkas inte. Städningen körs när en värd öppnar livequiz eller sina spel, och en gång per dygn om ett schemalagt jobb är igång.",
            "Ended live rooms are deleted automatically after 12 months, together with the players and answers in those rooms. Rooms that are still in progress are left alone. The cleanup runs when a host opens the live quiz or their games, and once a day when a scheduled job is enabled.",
          ),
          pick(
            locale,
            "Inloggningskakan gäller i 30 dagar. Spelarkakan i ett live-rum gäller i 24 timmar. En nödvändig kaka minns att du stängt kakmeddelandet i 180 dagar.",
            "The sign-in cookie lasts 30 days. The live-room player cookie lasts 24 hours. A necessary cookie remembers that you closed the cookie notice for 180 days.",
          ),
          pick(
            locale,
            "Tekniska loggar hos värden sparas en kort tid, som utgångspunkt upp till 30 dagar, enligt värdens inställningar.",
            "Technical logs at the host are kept for a short time, as a starting point up to 30 days, according to the host's settings.",
          ),
        ],
      },
      {
        id: "mottagare",
        heading: pick(locale, "Mottagare och biträden", "Processors and recipients"),
        paragraphs: [
          pick(
            locale,
            `${name} säljer inte personuppgifter och delar dem inte med annonsnätverk.`,
            `${name} does not sell personal data and does not share it with advertising networks.`,
          ),
          pick(
            locale,
            "Vercel tar emot trafiken och är biträde för drift och hosting av webbplatsen, inklusive korta tekniska loggar.",
            "Vercel receives the traffic and is a processor for running and hosting the site, including short technical logs.",
          ),
          pick(
            locale,
            "Neon tillhandahåller databasen. Produktionen ligger i EU, på Amazon Web Services i regionen eu-central-1 (Frankfurt).",
            "Neon provides the database. Production is in the EU, on Amazon Web Services in the region eu-central-1 (Frankfurt).",
          ),
        ],
      },
      {
        id: "overforing",
        heading: pick(locale, "Överföringar till tredjeland", "Transfers outside the EU"),
        paragraphs: [
          pick(
            locale,
            "Databasen med konto, quiz och resultat lagras i EU (AWS eu-central-1).",
            "The database with accounts, quizzes, and results is stored in the EU (AWS eu-central-1).",
          ),
          pick(
            locale,
            "Vercel kan behandla tekniska loggar utanför EU, bland annat i USA. Där en överföring från EU/EES saknar beslut om adekvat skyddsnivå är avsikten att EU-kommissionens standardavtalsklausuler ska användas. Det här är en mall: den som driver Quizfika behöver stämma av aktuellt biträdesavtal med Vercel och Neon.",
            "Vercel may process technical logs outside the EU, including in the United States. Where a transfer from the EU/EEA lacks an adequacy decision, the intention is to use the European Commission's standard contractual clauses. This is a template: the person who runs Quizfika needs to confirm the current data-processing terms with Vercel and Neon.",
          ),
        ],
      },
      {
        id: "rattigheter",
        heading: pick(locale, "Dina rättigheter", "Your rights"),
        paragraphs: [
          pick(
            locale,
            "Du har rätt till tillgång, rättelse, radering, dataportabilitet och invändning, och till att begränsa behandlingen i de fall förordningen anger.",
            "You have the right of access, rectification, erasure, data portability, and objection, and to restrict processing in the cases the regulation lists.",
          ),
          pick(
            locale,
            "Under Mitt konto kan du ladda ner en JSON-fil med konto, samtycken, quiz och spel, och radera kontot. Radering tar med quiz och spel som hör till kontot.",
            "Under My account you can download a JSON file with the account, consents, quizzes, and games, and delete the account. Deletion includes the quizzes and games that belong to the account.",
          ),
          pick(
            locale,
            `För rättelse eller en invändning, skriv till ${email}.`,
            `For a correction or an objection, write to ${email}.`,
          ),
        ],
      },
      {
        id: "klagomal",
        heading: pick(locale, "Klagomål till IMY", "Complaint to IMY"),
        paragraphs: [
          pick(
            locale,
            "Du kan lämna klagomål till Integritetsskyddsmyndigheten (IMY), imy.se, Box 8114, 104 20 Stockholm.",
            "You can lodge a complaint with the Swedish Authority for Privacy Protection (IMY), imy.se, Box 8114, 104 20 Stockholm, Sweden.",
          ),
        ],
      },
      {
        id: "kontakt",
        heading: pick(locale, "Kontakt", "Contact"),
        paragraphs: [
          pick(
            locale,
            `Frågor om personuppgifter skickas till ${email}. Personuppgiftsansvarig är ${name}.`,
            `Questions about personal data go to ${email}. The controller is ${name}.`,
          ),
        ],
      },
    ],
  };
}

export function cookieRows(locale: SiteLocale): CookieRow[] {
  const necessary = pick(locale, "Nödvändig", "Necessary");
  return [
    {
      name: "quizfika_session",
      category: necessary,
      purpose: pick(
        locale,
        "Håller dig inloggad. HttpOnly, skickas inte till skript på sidan.",
        "Keeps you signed in. HttpOnly, so page scripts cannot read it.",
      ),
      lifetime: pick(locale, "30 dagar", "30 days"),
    },
    {
      name: "quizfika_buzzer",
      category: necessary,
      purpose: pick(
        locale,
        "Spelarkod för live-rummet du gick med i, så att rummet känner igen dig. HttpOnly. Värdet är pinkod och token.",
        "Player token for the live room you joined, so the room recognises you. HttpOnly. The value is the PIN and the token.",
      ),
      lifetime: pick(locale, "24 timmar", "24 hours"),
    },
    {
      name: "quizfika-theme",
      category: necessary,
      purpose: pick(
        locale,
        "Minns ljust eller mörkt läge när du själv byter. Ingen spårning.",
        "Remembers light or dark mode when you switch it. No tracking.",
      ),
      lifetime: pick(locale, "1 år", "1 year"),
    },
    {
      name: "quizfika_consent",
      category: necessary,
      purpose: pick(
        locale,
        "Minns att du stängt kakmeddelandet, och vilken version av meddelandet det gällde.",
        "Remembers that you closed the cookie notice, and which version of the notice that was.",
      ),
      lifetime: pick(locale, "180 dagar", "180 days"),
    },
  ];
}

export function storageRows(locale: SiteLocale): CookieRow[] {
  const necessary = pick(locale, "Nödvändig", "Necessary");
  return [
    {
      name: "quizfika-theme",
      category: necessary,
      purpose: pick(locale, "Samma tema-val som kakan, som reserv i webbläsaren.", "The same theme choice as the cookie, kept in the browser as a fallback."),
      lifetime: pick(locale, "Tills du rensar webbplatsdata", "Until you clear site data"),
    },
    {
      name: "quizfika-sound",
      category: necessary,
      purpose: pick(locale, "Om ljudet i frågesporten är på eller av.", "Whether quiz sounds are on or off."),
      lifetime: pick(locale, "Tills du rensar webbplatsdata", "Until you clear site data"),
    },
    {
      name: "quizfika-buzzer:{pinkod}",
      category: necessary,
      purpose: pick(
        locale,
        "Spelartoken för ett visst rum, så att du kan fortsätta i samma rum. Samma ändamål som kakan quizfika_buzzer.",
        "Player token for one room, so you can continue in that room. Same purpose as the quizfika_buzzer cookie.",
      ),
      lifetime: pick(locale, "Tills du rensar webbplatsdata", "Until you clear site data"),
    },
    {
      name: "quizfika_consent",
      category: necessary,
      purpose: pick(locale, "Kopia av att kakmeddelandet är stängt, om kakan inte kan läsas.", "A copy of the closed cookie notice, if the cookie cannot be read."),
      lifetime: pick(locale, "180 dagar i praktiken, tillsammans med kakan", "180 days in practice, together with the cookie"),
    },
  ];
}

export function cookieDocument(locale: SiteLocale): { title: string; intro: string; sections: LegalSection[] } {
  return {
    title: pick(locale, "Kakpolicy", "Cookie policy"),
    intro: pick(
      locale,
      "Quizfika använder bara strikt nödvändiga kakor. Det finns ingen analys och ingen marknadsföring, så bannern är ett meddelande och inte en valruta. Texten är en mall.",
      "Quizfika uses only strictly necessary cookies. There is no analytics and no marketing, so the banner is a notice rather than a choice. This text is a template.",
    ),
    sections: [
      {
        id: "nodvandiga",
        heading: pick(locale, "Nödvändiga", "Necessary"),
        paragraphs: [
          pick(
            locale,
            "Nödvändiga kakor och motsvarande lagring behövs för att logga in, hålla ihop ett live-rum, minnas ljud och tema som du själv valt, och minnas att du stängt kakmeddelandet. De krävs för tjänsten du ber om. Du kan blockera dem i webbläsaren, men då slutar inloggning och rum att fungera.",
            "Necessary cookies and the matching storage are required to sign in, keep a live room together, remember sound and theme that you chose, and remember that you closed the cookie notice. They are required for the service you ask for. You can block them in the browser, but then sign-in and rooms stop working.",
          ),
        ],
      },
      {
        id: "ovriga",
        heading: pick(locale, "Ingen statistik eller marknadsföring", "No statistics or marketing"),
        paragraphs: [
          pick(
            locale,
            "Inga statistik- eller marknadsföringskakor sätts, och inga sådana skript laddas. Därför behövs inga reglage. Knappen Jag förstår stänger bara meddelandet.",
            "No statistics or marketing cookies are set, and no such scripts are loaded. No toggles are needed. The button I understand only closes the notice.",
          ),
          pick(
            locale,
            "Om det senare skulle tillkomma något som inte är nödvändigt ändras det här meddelandet först, och skriptet laddas inte utan ett riktigt samtycke. Sidfoten har en länk som visar meddelandet igen, och en länk hit.",
            "If something that is not necessary were added later, this notice would change first, and the script would not load without a real consent. The footer has a link that shows the notice again, and a link here.",
          ),
        ],
      },
      {
        id: "lokal",
        heading: pick(locale, "Lokal lagring", "Local storage"),
        paragraphs: [
          pick(
            locale,
            "Utöver kakorna sparar webbläsaren några nödvändiga värden i localStorage. De lämnar inte din enhet till ett annonsnätverk. De står i tabellen under kaklistan.",
            "Besides the cookies, the browser stores a few necessary values in localStorage. They are not sent to an advertising network. They are listed under the cookie table.",
          ),
        ],
      },
    ],
  };
}

export function aboutDocument(locale: SiteLocale): { title: string; intro: string; sections: LegalSection[] } {
  const email = legal.contactEmail;
  return {
    title: pick(locale, "Om Quizfika", "About Quizfika"),
    intro: pick(
      locale,
      "En fikapaus med tio frågor, eller ett eget quiz i ett privat rum.",
      "A fika break with ten questions, or your own quiz in a private room.",
    ),
    sections: [
      {
        id: "projekt",
        heading: pick(locale, "Ett privat projekt", "A private project"),
        paragraphs: identityParagraphs(locale),
      },
      {
        id: "kontakt",
        heading: pick(locale, "Kontakt", "Contact"),
        paragraphs: [
          pick(
            locale,
            `Skriv till ${email} om konto, personuppgifter eller något som behöver tas bort.`,
            `Write to ${email} about an account, personal data, or something that needs to be removed.`,
          ),
          pick(
            locale,
            "Villkor, integritet och kakor finns länkade i sidfoten. Dina samtycken, en kopia av uppgifterna och radering av kontot finns under Mitt konto.",
            "Terms, privacy, and cookies are linked in the footer. Your consents, a copy of the data, and account deletion are under My account.",
          ),
        ],
      },
    ],
  };
}
