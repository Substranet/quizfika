import type { Difficulty } from "@/lib/types";
import { q, type RawQuestion } from "../types";

function s(
  difficulty: Difficulty,
  n: number,
  question: string,
  correct: string,
  wrong: [string, string, string],
): RawQuestion {
  const id = `sv-history-${difficulty}-${String(n).padStart(2, "0")}`;
  return q("history", difficulty, question, correct, wrong, id);
}

export const historyQuestions: RawQuestion[] = [
  s("easy", 1, "Vem valdes till svensk kung 1523?", "Gustav Vasa", ["Karl XII", "Gustav II Adolf", "Birger jarl"]),
  s("easy", 2, "Vad kallades unionen mellan Danmark, Norge och Sverige som bildades 1397?", "Kalmarunionen", [
    "Nordiska rådet",
    "Hansan",
    "Personalunionen med Ryssland",
  ]),
  s("easy", 3, "Vilket år började andra världskriget i Europa?", "1939", ["1914", "1941", "1936"]),
  s("easy", 4, "Vilket år tog andra världskriget i Europa slut?", "1945", ["1944", "1939", "1918"]),
  s("easy", 5, "Vilket år började första världskriget?", "1914", ["1918", "1939", "1905"]),
  s("easy", 6, "Vilket år slutade första världskriget?", "1918", ["1914", "1945", "1929"]),
  s("easy", 7, "På vilken ö föddes Napoleon Bonaparte?", "Korsika", ["Sicilien", "Sardinien", "Kreta"]),
  s("easy", 8, "Vilket år föll Berlinmuren?", "1989", ["1961", "1991", "1975"]),
  s("easy", 9, "Vilket år började Berlinmuren byggas?", "1961", ["1945", "1989", "1953"]),
  s("easy", 10, "Vem ledde den indiska självständighetsrörelsen med ickevåld som metod?", "Mahatma Gandhi", [
    "Nelson Mandela",
    "Jawaharlal Nehru",
    "Winston Churchill",
  ]),
  s("easy", 11, "Vem blev Sydafrikas president 1994 efter apartheid?", "Nelson Mandela", [
    "Desmond Tutu",
    "Frederik de Klerk",
    "Mahatma Gandhi",
  ]),
  s("easy", 12, "Vilket år antogs USA:s självständighetsförklaring?", "1776", ["1789", "1492", "1865"]),
  s("easy", 13, "Vilket år inleddes den franska revolutionen?", "1789", ["1776", "1815", "1848"]),
  s("easy", 14, "Vem var svensk kung vid slaget vid Poltava 1709?", "Karl XII", [
    "Gustav II Adolf",
    "Karl X Gustav",
    "Gustav III",
  ]),
  s("easy", 15, "Vilket land besegrade Sverige vid Poltava 1709?", "Ryssland", ["Danmark", "Polen", "Preussen"]),
  s("easy", 16, "Var stupade Gustav II Adolf 1632?", "Vid Lützen", ["Vid Poltava", "I Stockholm", "Vid Narva"]),
  s("easy", 17, "I vilken stad lät Kristian II avrätta svenska adelsmän 1520?", "Stockholm", [
    "Uppsala",
    "Kalmar",
    "Västerås",
  ]),
  s("easy", 18, "Vilket år upplöstes unionen mellan Sverige och Norge?", "1905", ["1814", "1809", "1920"]),
  s("easy", 19, "Vilket år förlorade Sverige Finland till Ryssland?", "1809", ["1721", "1905", "1658"]),
  s("easy", 20, "Vad kallades vikingarnas skrivtecken?", "Runor", ["Hieroglyfer", "Kilskrift", "Gotiska bokstäver"]),
  s("easy", 21, "I vilket land står pyramiderna i Giza?", "Egypten", ["Grekland", "Mexiko", "Irak"]),
  s("easy", 22, "Vem räknas som den förste kejsaren av romarriket?", "Augustus", [
    "Julius Caesar",
    "Nero",
    "Konstantin",
  ]),
  s("easy", 23, "Vilket år f.Kr. mördades Julius Caesar?", "44 f.Kr.", ["753 f.Kr.", "27 f.Kr.", "476 e.Kr."]),
  s("easy", 24, "I vilken stad delade en mur öst och väst under kalla kriget?", "Berlin", ["Prag", "Warszawa", "Wien"]),
  s("easy", 25, "Vilket land anföll Polen den 1 september 1939?", "Tyskland", ["Sovjetunionen", "Italien", "Japan"]),
  s("easy", 26, "Vilket år nådde Kristoffer Columbus Amerika?", "1492", ["1453", "1517", "1066"]),
  s("easy", 27, "Vem abdikerade som svensk drottning 1654?", "Kristina", ["Margareta", "Ulrika Eleonora", "Lovisa Ulrika"]),
  s("easy", 28, "Var sköts Gustav III vid en maskeradbal 1792?", "På Operan i Stockholm", [
    "På Uppsala slott",
    "På Drottningholm",
    "I rikssalen",
  ]),
  s("easy", 29, "Vad var Birka under vikingatiden?", "En handelsplats", ["Ett universitet", "Ett kloster", "Ett varv"]),
  s("easy", 30, "Vem lät bygga den mur i norra England som bär hans namn?", "Hadrianus", [
    "Nero",
    "Augustus",
    "Konstantin",
  ]),
  s("easy", 31, "Vem var ledare för Nazityskland under andra världskriget?", "Adolf Hitler", [
    "Benito Mussolini",
    "Josef Stalin",
    "Francisco Franco",
  ]),
  s("easy", 32, "I vilket land stod Colosseum?", "Romarriket", ["Grekland", "Egypten", "Persien"]),

  s("medium", 1, "Vilket år spikade Martin Luther, enligt traditionen, upp sina 95 teser?", "1517", [
    "1492",
    "1618",
    "1453",
  ]),
  s("medium", 2, "Vem förknippas med tryckpressen med lösa typer i Europa på 1400-talet?", "Johannes Gutenberg", [
    "Martin Luther",
    "Leonardo da Vinci",
    "Galileo Galilei",
  ]),
  s("medium", 3, "Vem vann slaget vid Hastings 1066?", "Vilhelm Erövraren", [
    "Harald Hårdråde",
    "Karl den store",
    "Rickard Lejonhjärta",
  ]),
  s("medium", 4, "Vilket år utfärdades Magna Carta i England?", "1215", ["1066", "1314", "1485"]),
  s("medium", 5, "Under vilket århundrade drabbade digerdöden Europa som hårdast?", "1300-talet", [
    "1100-talet",
    "1500-talet",
    "1700-talet",
  ]),
  s("medium", 6, "Vilket fängelse stormades i Paris den 14 juli 1789?", "Bastiljen", [
    "Tower",
    "Castel Sant'Angelo",
    "Peter-Paulfästningen",
  ]),
  s("medium", 7, "Vilket år kröntes Napoleon till kejsare?", "1804", ["1789", "1815", "1799"]),
  s("medium", 8, "Vilket år började det amerikanska inbördeskriget?", "1861", ["1776", "1812", "1914"]),
  s("medium", 9, "Vilket år inträffade den ryska oktoberrevolutionen?", "1917", ["1905", "1922", "1914"]),
  s("medium", 10, "Vilket år undertecknades Versaillesfreden?", "1919", ["1914", "1918", "1945"]),
  s("medium", 11, "Vems mord i Sarajevo 1914 blev den tändande gnistan till första världskriget?", "Franz Ferdinand", [
    "Gavrilo Princip",
    "Kejsar Wilhelm II",
    "Tsaren Nikolaj II",
  ]),
  s("medium", 12, "Vad kallas de allierades landstigning i Normandie den 6 juni 1944?", "Dagen D", [
    "Dagen H",
    "Operation Barbarossa",
    "Blitzkrieg",
  ]),
  s("medium", 13, "Vilken stad träffades av den första atombomben som användes i krig, den 6 augusti 1945?", "Hiroshima", [
    "Nagasaki",
    "Tokyo",
    "Dresden",
  ]),
  s("medium", 14, "Vilket år grundades Förenta nationerna?", "1945", ["1919", "1939", "1955"]),
  s("medium", 15, "Vilket år upplöstes Sovjetunionen?", "1991", ["1989", "1999", "1985"]),
  s("medium", 16, "Vilket år sköts den första satelliten, Sputnik, upp?", "1957", ["1961", "1945", "1969"]),
  s("medium", 17, "Vilket kloster i England anfölls 793, ett årtal som ofta får markera vikingatidens början?", "Lindisfarne", [
    "Westminster",
    "Iona",
    "Canterbury",
  ]),
  s("medium", 18, "Vilken nordbo nådde enligt sagorna Nordamerika omkring år 1000?", "Leif Eriksson", [
    "Erik Röde",
    "Rurik",
    "Harald Blåtand",
  ]),
  s("medium", 19, "Vem räknas som Kalmarunionens samlande regent kring 1397?", "Margareta", [
    "Kristina",
    "Kristian II",
    "Valdemar Atterdag",
  ]),
  s("medium", 20, "Vem ledde upproret mot Erik av Pommern som bröt ut 1434?", "Engelbrekt Engelbrektsson", [
    "Nils Dacke",
    "Sten Sture den äldre",
    "Gustav Vasa",
  ]),
  s("medium", 21, "Vad kallades bondeupproret i Småland mot Gustav Vasa på 1540-talet?", "Dackefejden", [
    "Engelbrektsupproret",
    "Snapphanekriget",
    "Klubbekriget",
  ]),
  s("medium", 22, "Var dog Karl XII 1718?", "Vid Fredriksten", ["I Stockholm", "Vid Poltava", "I Lund"]),
  s("medium", 23, "Vilken fred 1809 avslutade kriget där Sverige förlorade Finland?", "Freden i Fredrikshamn", [
    "Freden i Nystad",
    "Freden i Roskilde",
    "Freden i Kiel",
  ]),
  s("medium", 24, "Vad hette den franske marskalk som blev svensk kung som Karl XIV Johan?", "Jean-Baptiste Bernadotte", [
    "Napoleon Bonaparte",
    "Gilbert du Motier de Lafayette",
    "Michel Ney",
  ]),
  s("medium", 25, "Vem gjorde folkhemmet till ett känt begrepp i svensk politik?", "Per Albin Hansson", [
    "Tage Erlander",
    "Hjalmar Branting",
    "Gustav Möller",
  ]),
  s("medium", 26, "Vilket år brukar det västromerska rikets fall dateras till?", "476", ["410", "1453", "800"]),
  s("medium", 27, "Vilken vulkan begravde Pompeji år 79?", "Vesuvius", ["Etna", "Stromboli", "Hekla"]),
  s("medium", 28, "Vilken sten blev nyckeln till att tyda egyptiska hieroglyfer?", "Rosettastenen", [
    "Rökstenen",
    "Moabstenen",
    "Behistuninskriften",
  ]),
  s("medium", 29, "I vilken stad står templet Parthenon?", "Aten", ["Rom", "Sparta", "Istanbul"]),
  s("medium", 30, "I vilken stad står Colosseum?", "Rom", ["Aten", "Kartago", "Florens"]),
  s("medium", 31, "Vem var Storbritanniens premiärminister under större delen av andra världskriget?", "Winston Churchill", [
    "Neville Chamberlain",
    "Clement Attlee",
    "Margaret Thatcher",
  ]),
  s("medium", 32, "Vilket år föll det östromerska riket när Konstantinopel erövrades?", "1453", ["1204", "476", "1517"]),

  s("hard", 1, "Vilken jarl förknippas med Stockholms grundande på 1200-talet?", "Birger jarl", [
    "Magnus Ladulås",
    "Birger Brosa",
    "Jon jarl",
  ]),
  s("hard", 2, "Vem grundade klosterorden som fick sitt centrum i Vadstena?", "Heliga Birgitta", [
    "Heliga Ingrid",
    "Elisabet Hesselblad",
    "Drottning Kristina",
  ]),
  s("hard", 3, "Vid vilken riksdag 1527 bröt Sverige med den katolska kyrkan?", "Västerås riksdag", [
    "Arboga riksdag",
    "Uppsala möte",
    "Riksdagen i Strängnäs",
  ]),
  s("hard", 4, "Vem efterträdde Gustav Vasa som kung?", "Erik XIV", ["Johan III", "Karl IX", "Magnus"]),
  s("hard", 5, "Vilket år avsattes Gustav IV Adolf?", "1809", ["1792", "1814", "1772"]),
  s("hard", 6, "Vad kallades tiden med svag kungamakt mellan Karl XII:s död och Gustav III:s kupp?", "Frihetstiden", [
    "Stormaktstiden",
    "Enväldets tid",
    "Unionstiden",
  ]),
  s("hard", 7, "Vilket år gjorde Gustav III sin statskupp?", "1772", ["1792", "1756", "1809"]),
  s("hard", 8, "Vilket år mördades Gustav III?", "1792", ["1772", "1809", "1814"]),
  s("hard", 9, "Under vilket århundrade var Sveriges stormaktstid som starkast?", "1600-talet", [
    "1400-talet",
    "1500-talet",
    "1800-talet",
  ]),
  s("hard", 10, "Vilken fred 1617 gav Sverige bland annat Ingermanland?", "Freden i Stolbova", [
    "Freden i Nystad",
    "Freden i Teusina",
    "Freden i Kardis",
  ]),
  s("hard", 11, "Vilken fred 1648 avslutade trettioåriga kriget?", "Westfaliska freden", [
    "Freden i Roskilde",
    "Freden i Utrecht",
    "Freden i Nijmegen",
  ]),
  s("hard", 12, "Vilket år bröt trettioåriga kriget ut?", "1618", ["1630", "1648", "1700"]),
  s("hard", 13, "Vilket år gick Sverige in i trettioåriga kriget?", "1630", ["1618", "1648", "1658"]),
  s("hard", 14, "Till vilken stad flyttade drottning Kristina efter sin abdikation?", "Rom", [
    "Paris",
    "Wien",
    "Madrid",
  ]),
  s("hard", 15, "Vad kallas Karl X Gustavs tåg över isen mot Danmark 1658?", "Tåget över Bält", [
    "Tåget över Kölen",
    "Ismarschen vid Narva",
    "Fälttåget mot Poltava",
  ]),
  s("hard", 16, "Vilken fred 1660 gav tillbaka Bornholm och Trondheims län till Danmark?", "Freden i Köpenhamn", [
    "Freden i Roskilde",
    "Freden i Brömsebro",
    "Freden i Kiel",
  ]),
  s("hard", 17, "Vilket år avskaffades ståndsriksdagen och ersattes av en tvåkammarriksdag?", "1866", [
    "1809",
    "1909",
    "1921",
  ]),
  s("hard", 18, "Vilket år fick Sverige den regeringsform som gjorde kungens roll ceremoniell?", "1974", [
    "1809",
    "1866",
    "1917",
  ]),
  s("hard", 19, "Vem var Sveriges statsminister 1946–1969?", "Tage Erlander", [
    "Per Albin Hansson",
    "Olof Palme",
    "Hjalmar Branting",
  ]),
  s("hard", 20, "Vilket år sjönk färjan Estonia?", "1994", ["1987", "1999", "2001"]),
  s("hard", 21, "Vilket år inträffade kärnkraftsolyckan i Tjernobyl?", "1986", ["1979", "1991", "1984"]),
  s("hard", 22, "Vilket år sjönk Titanic?", "1912", ["1905", "1918", "1898"]),
  s("hard", 23, "Vilket år inträffade Kubakrisen?", "1962", ["1956", "1968", "1961"]),
  s("hard", 24, "Vilket år höll Martin Luther King talet I have a dream i Washington?", "1963", [
    "1955",
    "1968",
    "1965",
  ]),
  s("hard", 25, "Vilket år släpptes Nelson Mandela ur fängelse?", "1990", ["1986", "1994", "1976"]),
  s("hard", 26, "Vilken bergsstad i dagens Peru återupptäcktes för omvärlden 1911?", "Machu Picchu", [
    "Chichén Itzá",
    "Teotihuacán",
    "Petra",
  ]),
  s("hard", 27, "Vem ledde den expedition som 1519–1522 blev den första att segla runt jorden, även om han själv dog på vägen?", "Ferdinand Magellan", [
    "Christofer Columbus",
    "Vasco da Gama",
    "James Cook",
  ]),
  s("hard", 28, "Vilket land antog världens första tryckfrihetsförordning 1766?", "Sverige", [
    "England",
    "Frankrike",
    "USA",
  ]),
  s("hard", 29, "Vid vilken flod låg kolonin Nya Sverige?", "Delawarefloden", [
    "Hudsonfloden",
    "Mississippifloden",
    "Saint Lawrencefloden",
  ]),
  s("hard", 30, "Vad kallades Gustav III:s krig mot Ryssland 1788–1790?", "Gustav III:s ryska krig", [
    "Stora nordiska kriget",
    "Hattarnas ryska krig",
    "Finska kriget",
  ]),
  s("hard", 31, "Vilket år hölls Uppsala möte, där Sverige slutgiltigt blev lutherskt?", "1593", [
    "1527",
    "1544",
    "1634",
  ]),
  s("hard", 32, "Vem var svensk riksföreståndare och segrade vid Brunkeberg 1471?", "Sten Sture den äldre", [
    "Sten Sture den yngre",
    "Gustav Vasa",
    "Engelbrekt Engelbrektsson",
  ]),
];
