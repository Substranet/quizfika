import type { Difficulty } from "@/lib/types";
import { q, type RawQuestion } from "../types";

function s(
  difficulty: Difficulty,
  n: number,
  question: string,
  correct: string,
  wrong: [string, string, string],
): RawQuestion {
  const id = `sv-sports-${difficulty}-${String(n).padStart(2, "0")}`;
  return q("sports", difficulty, question, correct, wrong, id);
}

export const sportsQuestions: RawQuestion[] = [
  s("easy", 1, "Hur många spelare från ett lag får vara på planen i fotboll?", "11", ["9", "7", "15"]),
  s("easy", 2, "Hur många spelare från ett lag är samtidigt på isen i ishockey, inklusive målvakten?", "6", [
    "5",
    "7",
    "11",
  ]),
  s("easy", 3, "Hur många ringar finns i den olympiska symbolen?", "5", ["4", "6", "7"]),
  s("easy", 4, "Hur långt är ett maratonlopp?", "42,195 km", ["40 km", "26 km", "50 km"]),
  s("easy", 5, "Vilket landslag kallas Tre Kronor?", "Sveriges herrar i ishockey", [
    "Sveriges damer i fotboll",
    "Sveriges herrar i handboll",
    "Sveriges herrar i bandy",
  ]),
  s("easy", 6, "I vilken sport används en puck?", "Ishockey", ["Bandy", "Innebandy", "Curling"]),
  s("easy", 7, "På vilket underlag spelas Wimbledon?", "Gräs", ["Grus", "Hardcourt", "Matta"]),
  s("easy", 8, "På vilket underlag spelas Franska öppna i tennis?", "Grus", ["Gräs", "Is", "Parkett"]),
  s("easy", 9, "Vilken färg har ledartröjan i Tour de France?", "Gul", ["Grön", "Röd", "Rosa"]),
  s("easy", 10, "Vilken liga spelar man om Stanley Cup?", "NHL i ishockey", [
    "NFL i amerikansk fotboll",
    "NBA i basket",
    "MLB i baseboll",
  ]),
  s("easy", 11, "Vilken sport avgörs i Super Bowl?", "Amerikansk fotboll", ["Baseboll", "Basket", "Ishockey"]),
  s("easy", 12, "Vilket land arrangerade fotbolls-VM för herrar 1958?", "Sverige", ["Brasilien", "Tyskland", "Italien"]),
  s("easy", 13, "Vem vann fotbolls-VM 1958?", "Brasilien", ["Sverige", "Tyskland", "Uruguay"]),
  s("easy", 14, "I vilken sport blev Björn Borg världskänd?", "Tennis", ["Golf", "Ishockey", "Fotboll"]),
  s("easy", 15, "I vilken sport blev Zlatan Ibrahimović världskänd?", "Fotboll", ["Ishockey", "Handboll", "Tennis"]),
  s("easy", 16, "I vilken sport blev Ingemar Stenmark världskänd?", "Alpin skidåkning", [
    "Längdskidåkning",
    "Backhoppning",
    "Skidskytte",
  ]),
  s("easy", 17, "Hur många år går det normalt mellan två fotbolls-VM?", "4", ["2", "3", "5"]),
  s("easy", 18, "Vilket land kom Usain Bolt ifrån?", "Jamaica", ["USA", "Kenya", "Storbritannien"]),
  s("easy", 19, "I vilken sport tog Michael Phelps sina olympiska guld?", "Simning", [
    "Friidrott",
    "Cykling",
    "Gymnastik",
  ]),
  s("easy", 20, "I vilken stad hölls de olympiska sommarspelen 1912?", "Stockholm", ["Göteborg", "Oslo", "Helsingfors"]),
  s("easy", 21, "Hur många spelare från varje lag är på planen i volleyboll?", "6", ["5", "7", "11"]),
  s("easy", 22, "Hur många perioder spelas en ishockeymatch normalt i SHL?", "3", ["2", "4", "5"]),
  s("easy", 23, "I vilken sport gör man en hole-in-one?", "Golf", ["Tennis", "Curling", "Bowling"]),
  s("easy", 24, "Hur många hål har en vanlig golfrunda?", "18", ["9", "12", "21"]),
  s("easy", 25, "Vilken kroppsdel får en utespelare i fotboll inte ta bollen med med flit?", "Händerna", [
    "Fötterna",
    "Huvudet",
    "Bröstet",
  ]),
  s("easy", 26, "Vilken sport spelas på is med en liten boll och böjda klubbor, inte med en puck?", "Bandy", [
    "Ishockey",
    "Curling",
    "Short track",
  ]),
  s("easy", 27, "Vad kallas den svenska inomhussporten med plastklubba och en hålad boll?", "Innebandy", [
    "Bandy",
    "Landhockey",
    "Cricket",
  ]),
  s("easy", 28, "Vilken färg har en tennisboll i modernt elitspel oftast?", "Gul", ["Vit", "Orange", "Grön"]),
  s("easy", 29, "I vilken sport tävlar man i slalom och storslalom?", "Alpin skidåkning", [
    "Längdskidåkning",
    "Skidskytte",
    "Backhoppning",
  ]),
  s("easy", 30, "Hur många set måste en herrspelare vinna för att ta en match i Wimbledon?", "3", ["2", "4", "5"]),
  s("easy", 31, "I vilken sport används en sten som glider mot ett mål på is?", "Curling", [
    "Bandy",
    "Ishockey",
    "Konståkning",
  ]),
  s("easy", 32, "Hur många poäng ger en touchdown i amerikansk fotboll, före extrapoängen?", "6", [
    "3",
    "2",
    "7",
  ]),

  s("medium", 1, "Vem gjorde det berömda volleyskottet mot England 2012?", "Zlatan Ibrahimović", [
    "Henrik Larsson",
    "Tomas Brolin",
    "Gunnar Nordahl",
  ]),
  s("medium", 2, "Hur många år i rad vann Björn Borg Wimbledon 1976–1980?", "5", ["3", "4", "6"]),
  s("medium", 3, "Vilken simsätt är Sarah Sjöström mest känd för?", "Fjärilsim", ["Bröstsim", "Ryggsim", "Vattenpolo"]),
  s("medium", 4, "I vilken gren tog Carolina Klüft OS-guld i Aten 2004?", "Sjukamp", [
    "Längdhopp",
    "Höjdhopp",
    "Maraton",
  ]),
  s("medium", 5, "Vilken svensk backhoppare blev känd för V-stilen?", "Jan Boklöv", [
    "Staffan Tällberg",
    "Sven Selånger",
    "Espen Bredesen",
  ]),
  s("medium", 6, "I vilken by i Lappland växte Ingemar Stenmark upp?", "Tärnaby", ["Hemavan", "Åre", "Funäsdalen"]),
  s("medium", 7, "Vilket NHL-lag spelade Henrik Lundqvist flest säsonger för?", "New York Rangers", [
    "Toronto Maple Leafs",
    "Detroit Red Wings",
    "Colorado Avalanche",
  ]),
  s("medium", 8, "Vilket NHL-lag var Mats Sundin lagkapten för?", "Toronto Maple Leafs", [
    "Vancouver Canucks",
    "Montreal Canadiens",
    "New York Rangers",
  ]),
  s("medium", 9, "Vilken svensk back blev en legend i Toronto Maple Leafs?", "Börje Salming", [
    "Nicklas Lidström",
    "Erik Karlsson",
    "Victor Hedman",
  ]),
  s("medium", 10, "Vem gjorde det avgörande straffmålet mot Kanada i OS-finalen i ishockey 1994?", "Peter Forsberg", [
    "Mats Sundin",
    "Daniel Alfredsson",
    "Tomas Jonsson",
  ]),
  s("medium", 11, "I vilken stad hölls vinter-OS 1994?", "Lillehammer", ["Albertville", "Nagano", "Oslo"]),
  s("medium", 12, "Vilken placering tog Sveriges herrar i fotbolls-VM 1994?", "Tredje plats", [
    "Världsmästare",
    "Andra plats",
    "Fjärde plats",
  ]),
  s("medium", 13, "Vem vann fotbolls-VM 2014?", "Tyskland", ["Argentina", "Brasilien", "Spanien"]),
  s("medium", 14, "Vem vann fotbolls-VM 2018?", "Frankrike", ["Kroatien", "Brasilien", "Tyskland"]),
  s("medium", 15, "Vem vann fotbolls-VM 2022?", "Argentina", ["Frankrike", "Brasilien", "Spanien"]),
  s("medium", 16, "Vem vann fotbolls-VM 2010?", "Spanien", ["Nederländerna", "Tyskland", "Italien"]),
  s("medium", 17, "I vilken stad föddes Zlatan Ibrahimović?", "Malmö", ["Stockholm", "Göteborg", "Helsingborg"]),
  s("medium", 18, "Vilken svensk tennisspelare vann Wimbledon 1988 och 1990?", "Stefan Edberg", [
    "Mats Wilander",
    "Björn Borg",
    "Jonas Björkman",
  ]),
  s("medium", 19, "I vilken gren tävlar Armand Duplantis?", "Stavhopp", ["Längdhopp", "Höjdhopp", "Tresteg"]),
  s("medium", 20, "I vilken sport blev Annika Sörenstam världskänd?", "Golf", ["Tennis", "Simning", "Friidrott"]),
  s("medium", 21, "I vilken sport tog Gunde Svan flera OS-guld?", "Längdskidåkning", [
    "Alpin skidåkning",
    "Skidskytte",
    "Backhoppning",
  ]),
  s("medium", 22, "I vilken sport tog Charlotte Kalla OS-guld?", "Längdskidåkning", [
    "Alpin skidåkning",
    "Skidskytte",
    "Hastighetsåkning på skridsko",
  ]),
  s("medium", 23, "I vilken sport tog Anja Pärson sina OS-medaljer?", "Alpin skidåkning", [
    "Längdskidåkning",
    "Snowboard",
    "Freestyle",
  ]),
  s("medium", 24, "Vem är känd för handgudsmålet mot England i VM 1986?", "Diego Maradona", [
    "Pelé",
    "Lionel Messi",
    "Zinedine Zidane",
  ]),
  s("medium", 25, "Vilken brasilianare var med och vann fotbolls-VM 1958, 1962 och 1970?", "Pelé", [
    "Garrincha",
    "Zico",
    "Ronaldo",
  ]),
  s("medium", 26, "Hur många guld tog Michael Phelps vid OS i Peking 2008?", "8", ["5", "6", "10"]),
  s("medium", 27, "Vid vilka tre olympiska spel vann Usain Bolt guld på 100 meter?", "2008, 2012 och 2016", [
    "2004, 2008 och 2012",
    "2012, 2016 och 2020",
    "2000, 2004 och 2008",
  ]),
  s("medium", 28, "På vilken arena spelades VM-finalen i fotboll 1958?", "Råsunda", ["Ullevi", "Wembley", "Maracanã"]),
  s("medium", 29, "Vad kallas kombinationen Vasaloppet, Vätternrundan, Vansbrosimningen och Lidingöloppet?", "En svensk klassiker", [
    "Vasaloppstrippeln",
    "Nordens grand slam",
    "Fyrkampen",
  ]),
  s("medium", 30, "Vilket land vann herrarnas fotbolls-EM 1992 efter att ha tagit plats sent i turneringen?", "Danmark", [
    "Sverige",
    "Tyskland",
    "Nederländerna",
  ]),
  s("medium", 31, "I vilken stad ligger Friends Arena, där Zlatans volleyskott mot England gjordes?", "Solna", [
    "Göteborg",
    "Malmö",
    "Helsingborg",
  ]),
  s("medium", 32, "Vilken svensk klubb fostrade Zlatan Ibrahimović innan han gick till Ajax?", "Malmö FF", [
    "IFK Göteborg",
    "AIK",
    "Helsingborgs IF",
  ]),

  s("hard", 1, "Hur många singeltitlar i Grand Slam tog Björn Borg?", "11", ["8", "10", "14"]),
  s("hard", 2, "Vilket år vann Sverige OS-guld i ishockey för herrar i Lillehammer?", "1994", [
    "1992",
    "1980",
    "2006",
  ]),
  s("hard", 3, "Vem var målvakt i Tre Kronor under OS-finalen 1994?", "Tommy Salo", [
    "Henrik Lundqvist",
    "Pelle Lindbergh",
    "Jarmo Myllys",
  ]),
  s("hard", 4, "Mot vilket land spelade Sverige VM-bronsmatchen i fotboll 1994?", "Bulgarien", [
    "Italien",
    "Brasilien",
    "Rumänien",
  ]),
  s("hard", 5, "Vem var förbundskapten för Sveriges herrar i fotbolls-VM 1994?", "Tommy Svensson", [
    "Lars Lagerbäck",
    "Erik Hamrén",
    "Olle Nordin",
  ]),
  s("hard", 6, "Vilken klubb spelade Tomas Brolin i under fotbolls-VM 1994?", "Parma", [
    "AC Milan",
    "Juventus",
    "Ajax",
  ]),
  s("hard", 7, "Vilket resultat slutade VM-finalen 1958 med, Brasilien mot Sverige?", "5–2 till Brasilien", [
    "3–1 till Brasilien",
    "2–1 till Sverige",
    "4–2 till Brasilien",
  ]),
  s("hard", 8, "Hur många gånger vann Ingemar Stenmark den alpina världscupen totalt?", "3", ["1", "2", "5"]),
  s("hard", 9, "I vilka två alpina grenar tog Ingemar Stenmark nästan alla sina segrar?", "Slalom och storslalom", [
    "Störtlopp och super-G",
    "Störtlopp och slalom",
    "Super-G och storslalom",
  ]),
  s("hard", 10, "Vilket år vann Björn Borg sitt första Wimbledon?", "1976", ["1974", "1978", "1980"]),
  s("hard", 11, "Hur många gånger vann Björn Borg Franska öppna?", "6", ["4", "5", "7"]),
  s("hard", 12, "Vilken bana i Göteborg stod värd för flera matcher under fotbolls-VM 1958?", "Ullevi", [
    "Råsunda",
    "Gamla Ullevi",
    "Nya Parken",
  ]),
  s("hard", 13, "Vem vann det allra första Vasaloppet 1922?", "Ernst Alm", [
    "Nils Karlsson",
    "Sven-Åke Lundbäck",
    "Gunde Svan",
  ]),
  s("hard", 14, "Vilket år kördes det första Vasaloppet?", "1922", ["1924", "1932", "1950"]),
  s("hard", 15, "Var startar och slutar cykelloppet Vätternrundan?", "Motala", ["Jönköping", "Vadstena", "Örebro"]),
  s("hard", 16, "Hur lång är den klassiska distansen i Lidingöloppet?", "30 km", ["15 km", "21 km", "42 km"]),
  s("hard", 17, "Hur lång är Vansbrosimningen?", "3 km", ["1 km", "2 km", "5 km"]),
  s("hard", 18, "Vem tog OS-guld på både 5 000 och 10 000 meter skridsko i Calgary 1988?", "Tomas Gustafson", [
    "Åke Seyffarth",
    "Johnny Nilsson",
    "Eric Heiden",
  ]),
  s("hard", 19, "Vem hoppade 2,42 meter i höjdhopp i Stockholm 1987?", "Patrik Sjöberg", [
    "Stefan Holm",
    "Kajsa Bergqvist",
    "Linus Thörnblad",
  ]),
  s("hard", 20, "Vem tog OS-guld i höjdhopp för herrar i Aten 2004?", "Stefan Holm", [
    "Patrik Sjöberg",
    "Staffan Strand",
    "Linus Thörnblad",
  ]),
  s("hard", 21, "Vilket land mötte Sverige i OS-finalen i ishockey 2006, en final som Sverige vann?", "Finland", [
    "Kanada",
    "Ryssland",
    "Tjeckien",
  ]),
  s("hard", 22, "Vem sköt segermålet för Sverige i OS-finalen i ishockey 2006?", "Nicklas Lidström", [
    "Peter Forsberg",
    "Mats Sundin",
    "Daniel Alfredsson",
  ]),
  s("hard", 23, "Vilken tour är Annika Sörenstam mest känd för att ha dominerat?", "LPGA-touren", [
    "PGA-touren",
    "European Tour",
    "Korn Ferry Tour",
  ]),
  s("hard", 24, "Vem tog OS-guld i linjelopp på cykel i Montreal 1976?", "Bernt Johansson", [
    "Gösta Pettersson",
    "Sven-Åke Nilsson",
    "Magnus Bäckstedt",
  ]),
  s("hard", 25, "I vilken sport tog Pernilla Wiberg sina OS-guld?", "Alpin skidåkning", [
    "Längdskidåkning",
    "Skidskytte",
    "Snowboard",
  ]),
  s("hard", 26, "Vem vann damernas totala världscup i skidskytte sex säsonger i rad 1997–2002?", "Magdalena Forsberg", [
    "Magdalena Neuner",
    "Liv Grete Skjelbreid",
    "Anna Carin Zidek",
  ]),
  s("hard", 27, "Hur många spelare består ett curlinglag av?", "4", ["3", "5", "6"]),
  s("hard", 28, "I vilken skotsk klubb blev Henrik Larsson en målskyttsledare?", "Celtic", [
    "Rangers",
    "Aberdeen",
    "Hibernian",
  ]),
  s("hard", 29, "Med vilken klubb vann Henrik Larsson Champions League 2006?", "FC Barcelona", [
    "Celtic",
    "Manchester United",
    "Real Madrid",
  ]),
  s("hard", 30, "Vem var förbundskapten när Sveriges damer tog OS-silver i fotboll 2016?", "Pia Sundhage", [
    "Marika Domanski-Lyfors",
    "Thomas Dennerby",
    "Peter Gerhardsson",
  ]),
  s("hard", 31, "Vilket år tog Sveriges damer OS-silver i fotboll i Rio?", "2016", ["2012", "2008", "2021"]),
  s("hard", 32, "Med vilket NHL-lag vann Nicklas Lidström Stanley Cup flera gånger?", "Detroit Red Wings", [
    "Colorado Avalanche",
    "New York Rangers",
    "Toronto Maple Leafs",
  ]),
];
