import type { Difficulty } from "@/lib/types";
import { q, type RawQuestion } from "../types";

function s(
  difficulty: Difficulty,
  n: number,
  question: string,
  correct: string,
  wrong: [string, string, string],
): RawQuestion {
  const id = `sv-entertainment-${difficulty}-${String(n).padStart(2, "0")}`;
  return q("entertainment", difficulty, question, correct, wrong, id);
}

export const entertainmentQuestions: RawQuestion[] = [
  s("easy", 1, "Vilken svensk grupp vann Eurovision Song Contest 1974 med Waterloo?", "ABBA", [
    "Roxette",
    "Ace of Base",
    "Europe",
  ]),
  s("easy", 2, "Vem skrev böckerna om Pippi Långstrump?", "Astrid Lindgren", [
    "Selma Lagerlöf",
    "Elsa Beskow",
    "Tove Jansson",
  ]),
  s("easy", 3, "Vad heter Pippi Långstrumps häst?", "Lilla Gubben", ["Herr Nilsson", "Mårten", "Lilla My"]),
  s("easy", 4, "Vad heter huset där Pippi Långstrump bor?", "Villa Villekulla", [
    "Katthult",
    "Junibacken",
    "Mattisborgen",
  ]),
  s("easy", 5, "Vad heter apan som bor hos Pippi Långstrump?", "Herr Nilsson", [
    "Lilla Gubben",
    "Alfons",
    "Skorpan",
  ]),
  s("easy", 6, "Vad heter gården där Emil i Lönneberga bor?", "Katthult", [
    "Villa Villekulla",
    "Bullerbyn",
    "Mattisborgen",
  ]),
  s("easy", 7, "Vad heter Emil i Lönnebergas lillasyster?", "Ida", ["Ronja", "Madicken", "Annika"]),
  s("easy", 8, "Vem skrev Nils Holgerssons underbara resa genom Sverige?", "Selma Lagerlöf", [
    "Astrid Lindgren",
    "August Strindberg",
    "Verner von Heidenstam",
  ]),
  s("easy", 9, "Vem skapade mumintrollen?", "Tove Jansson", [
    "Astrid Lindgren",
    "Gunilla Bergström",
    "Sven Nordqvist",
  ]),
  s("easy", 10, "Vem skapade Alfons Åberg?", "Gunilla Bergström", [
    "Astrid Lindgren",
    "Elsa Beskow",
    "Sven Nordqvist",
  ]),
  s("easy", 11, "Vem skapade Pettson och Findus?", "Sven Nordqvist", [
    "Rune Andréasson",
    "Gunilla Bergström",
    "Jan Lööf",
  ]),
  s("easy", 12, "Vem skapade seriefiguren Bamse?", "Rune Andréasson", [
    "Sven Nordqvist",
    "Jan Lööf",
    "Charlie Christensen",
  ]),
  s("easy", 13, "Vilken stad kom The Beatles ifrån?", "Liverpool", ["London", "Manchester", "Birmingham"]),
  s("easy", 14, "Hur många medlemmar hade The Beatles?", "4", ["3", "5", "6"]),
  s("easy", 15, "Vem skrev pjäsen Romeo och Julia?", "William Shakespeare", [
    "Charles Dickens",
    "Jane Austen",
    "George Orwell",
  ]),
  s("easy", 16, "Vem skrev böckerna om Harry Potter?", "J.K. Rowling", [
    "J.R.R. Tolkien",
    "C.S. Lewis",
    "Roald Dahl",
  ]),
  s("easy", 17, "Vem skrev Sagan om ringen?", "J.R.R. Tolkien", [
    "J.K. Rowling",
    "C.S. Lewis",
    "George R.R. Martin",
  ]),
  s("easy", 18, "Vem målade Mona Lisa?", "Leonardo da Vinci", [
    "Michelangelo",
    "Raphael",
    "Vincent van Gogh",
  ]),
  s("easy", 19, "I vilket museum hänger Mona Lisa?", "Louvre", ["British Museum", "Prado", "Uffizierna"]),
  s("easy", 20, "Vem målade Stjärnenatt?", "Vincent van Gogh", [
    "Claude Monet",
    "Edvard Munch",
    "Pablo Picasso",
  ]),
  s("easy", 21, "Vem målade Skriet?", "Edvard Munch", [
    "Vincent van Gogh",
    "Anders Zorn",
    "Pablo Picasso",
  ]),
  s("easy", 22, "Vad heter lejonungen som är huvudperson i Lejonkungen?", "Simba", ["Mufasa", "Nala", "Scar"]),
  s("easy", 23, "Vad heter isdrottningen i Frost?", "Elsa", ["Anna", "Merida", "Moana"]),
  s("easy", 24, "Vem skrev detektivhistorierna om Sherlock Holmes?", "Arthur Conan Doyle", [
    "Agatha Christie",
    "Edgar Allan Poe",
    "Ian Fleming",
  ]),
  s("easy", 25, "I vilken stad utspelar sig berättelserna om Sherlock Holmes i huvudsak?", "London", [
    "Paris",
    "Edinburgh",
    "Oxford",
  ]),
  s("easy", 26, "Vad heter den svenska tävlingen som utser landets bidrag till Eurovision?", "Melodifestivalen", [
    "På spåret",
    "Idol",
    "Allsång på Skansen",
  ]),
  s("easy", 27, "I vilken stad ligger Dramaten, Sveriges nationalscen för talteater?", "Stockholm", [
    "Göteborg",
    "Malmö",
    "Uppsala",
  ]),
  s("easy", 28, "Vilken grupp sjöng Bohemian Rhapsody?", "Queen", ["The Beatles", "ABBA", "Pink Floyd"]),
  s("easy", 29, "Vem var sångare i Queen?", "Freddie Mercury", ["Elton John", "David Bowie", "Mick Jagger"]),
  s("easy", 30, "Vem regisserade den ursprungliga Star Wars-filmen från 1977?", "George Lucas", [
    "Steven Spielberg",
    "Ridley Scott",
    "James Cameron",
  ]),
  s("easy", 31, "Vad heter trollkarlen som hjälper hobbitarna i Sagan om ringen?", "Gandalf", [
    "Dumbledore",
    "Saruman",
    "Merlin",
  ]),
  s("easy", 32, "Vad heter hobbiten som får i uppdrag att bära ringen till Mordor?", "Frodo", [
    "Bilbo",
    "Sam",
    "Merry",
  ]),

  s("medium", 1, "Vilka var de fyra medlemmarna i ABBA?", "Agnetha, Björn, Benny och Anni-Frid", [
    "Agnetha, Björn, Benny och Carola",
    "Agnetha, Per, Benny och Frida",
    "Marie, Per, Benny och Agnetha",
  ]),
  s("medium", 2, "Vilken låt vann Eurovision för Herreys 1984?", "Diggi-Loo Diggi-Ley", [
    "Waterloo",
    "Fångad av en stormvind",
    "Euphoria",
  ]),
  s("medium", 3, "Vilken låt vann Loreen Eurovision med 2012?", "Euphoria", [
    "Tattoo",
    "Heroes",
    "Waterloo",
  ]),
  s("medium", 4, "Vilken låt vann Måns Zelmerlöw Eurovision med 2015?", "Heroes", [
    "Euphoria",
    "Tattoo",
    "Popular",
  ]),
  s("medium", 5, "Vilken låt vann Carola Eurovision med 1991?", "Fångad av en stormvind", [
    "Främling",
    "Invincible",
    "Waterloo",
  ]),
  s("medium", 6, "Vilka två artister utgjorde Roxette?", "Per Gessle och Marie Fredriksson", [
    "Per Gessle och Eva Dahlgren",
    "Orup och Marie Fredriksson",
    "Mauro Scocco och Eva Dahlgren",
  ]),
  s("medium", 7, "Vilken Roxette-låt blev stor genom filmen Pretty Woman?", "It Must Have Been Love", [
    "The Look",
    "Joyride",
    "Listen to Your Heart",
  ]),
  s("medium", 8, "Vad hette Avicii i verkligheten?", "Tim Bergling", [
    "Tim Berggren",
    "Martin Sandberg",
    "Axwell",
  ]),
  s("medium", 9, "Vilken låt med Aloe Blacc gjorde Avicii till en världshit 2013?", "Wake Me Up", [
    "Levels",
    "Hey Brother",
    "The Nights",
  ]),
  s("medium", 10, "Vilka tre ingick i Swedish House Mafia?", "Axwell, Steve Angello och Sebastian Ingrosso", [
    "Avicii, Axwell och Alesso",
    "Axwell, Eric Prydz och Darin",
    "Steve Angello, Tim Bergling och Robyn",
  ]),
  s("medium", 11, "Vilken låt är Europe mest kända för?", "The Final Countdown", [
    "The Look",
    "Dancing on My Own",
    "The Sign",
  ]),
  s("medium", 12, "Vilken låt är Robyn mest känd för internationellt?", "Dancing on My Own", [
    "Lovefool",
    "The Sign",
    "It Must Have Been Love",
  ]),
  s("medium", 13, "Vilken låt är The Cardigans mest kända för?", "Lovefool", [
    "Dancing on My Own",
    "The Sign",
    "Waterloo",
  ]),
  s("medium", 14, "Vilken stad kommer Ace of Base ifrån?", "Göteborg", ["Stockholm", "Malmö", "Uppsala"]),
  s("medium", 15, "Vad heter hackern i Stieg Larssons Millenniumböcker?", "Lisbeth Salander", [
    "Mikael Blomkvist",
    "Kurt Wallander",
    "Annika Bengtzon",
  ]),
  s("medium", 16, "Vad är originaltiteln på den första Millenniumboken?", "Män som hatar kvinnor", [
    "Flickan som lekte med elden",
    "Luftslottet som sprängdes",
    "Det som inte dödar oss",
  ]),
  s("medium", 17, "Vem skrev böckerna om Kurt Wallander?", "Henning Mankell", [
    "Stieg Larsson",
    "Camilla Läckberg",
    "Liza Marklund",
  ]),
  s("medium", 18, "I vilken stad arbetar Kurt Wallander som polis?", "Ystad", ["Malmö", "Helsingborg", "Lund"]),
  s("medium", 19, "Vem skrev romanen En man som heter Ove?", "Fredrik Backman", [
    "Jonas Jonasson",
    "Henning Mankell",
    "John Ajvide Lindqvist",
  ]),
  s("medium", 20, "Vem regisserade filmen Fucking Åmål?", "Lukas Moodysson", [
    "Ruben Östlund",
    "Roy Andersson",
    "Tomas Alfredson",
  ]),
  s("medium", 21, "Vem skrev romanen Låt den rätte komma in?", "John Ajvide Lindqvist", [
    "John Ajvide Holm",
    "Henning Mankell",
    "Fredrik Backman",
  ]),
  s("medium", 22, "Vem regisserade Det sjunde inseglet?", "Ingmar Bergman", [
    "Bo Widerberg",
    "Roy Andersson",
    "Victor Sjöström",
  ]),
  s("medium", 23, "Vem regisserade Fanny och Alexander?", "Ingmar Bergman", [
    "Lukas Moodysson",
    "Jan Troell",
    "Colin Nutley",
  ]),
  s("medium", 24, "Vem skrev romanen Röda rummet?", "August Strindberg", [
    "Selma Lagerlöf",
    "Hjalmar Söderberg",
    "Verner von Heidenstam",
  ]),
  s("medium", 25, "Vem var den första kvinnan som fick Nobelpriset i litteratur?", "Selma Lagerlöf", [
    "Astrid Lindgren",
    "Elin Wägner",
    "Nelly Sachs",
  ]),
  s("medium", 26, "Vem fick Nobelpriset i litteratur 2011?", "Tomas Tranströmer", [
    "Harry Martinson",
    "Pär Lagerkvist",
    "Kjell Espmark",
  ]),
  s("medium", 27, "Efter vem är Augustpriset uppkallat?", "August Strindberg", [
    "August Blanche",
    "August Palm",
    "Selma Lagerlöf",
  ]),
  s("medium", 28, "Vilket land kommer låtskrivaren Max Martin ifrån?", "Sverige", ["USA", "Storbritannien", "Norge"]),
  s("medium", 29, "Vilken svensk studio ligger bakom spelserien Battlefield?", "DICE", ["Mojang", "King", "Avalanche"]),
  s("medium", 30, "Vilket företag gav först ut Minecraft?", "Mojang", ["DICE", "King", "Nintendo"]),
  s("medium", 31, "Vem komponerade Nionde symfonin med texten Till glädjen?", "Ludwig van Beethoven", [
    "Wolfgang Amadeus Mozart",
    "Johann Sebastian Bach",
    "Antonio Vivaldi",
  ]),
  s("medium", 32, "Vem komponerade De fyra årstiderna?", "Antonio Vivaldi", [
    "Wolfgang Amadeus Mozart",
    "Johann Sebastian Bach",
    "Georg Friedrich Händel",
  ]),

  s("hard", 1, "Vilken låt vann Loreen Eurovision med 2023?", "Tattoo", ["Euphoria", "Heroes", "Arcade"]),
  s("hard", 2, "Vilken låt vann Charlotte Nilsson Eurovision med 1999?", "Take Me to Your Heaven", [
    "Fångad av en stormvind",
    "Invincible",
    "Heroes",
  ]),
  s("hard", 3, "Vem är sångare och låtskrivare i bandet Kent?", "Joakim Berg", [
    "Per Gessle",
    "Orup",
    "Mauro Scocco",
  ]),
  s("hard", 4, "Vem sjöng Sol, vind och vatten?", "Ted Gärdestad", [
    "Cornelis Vreeswijk",
    "Evert Taube",
    "Tommy Körberg",
  ]),
  s("hard", 5, "Vem skrev visan Fritiof och Carmencita?", "Evert Taube", [
    "Cornelis Vreeswijk",
    "Carl Michael Bellman",
    "Birger Sjöberg",
  ]),
  s("hard", 6, "Vilken svensk sångerska är känd för Sakta vi gå genom stan?", "Monica Zetterlund", [
    "Siw Malmkvist",
    "Lill Lindfors",
    "Alice Babs",
  ]),
  s("hard", 7, "I vilket land föddes Cornelis Vreeswijk?", "Nederländerna", ["Sverige", "Belgien", "Danmark"]),
  s("hard", 8, "Vilken film av Ruben Östlund vann Guldpalmen 2017?", "The Square", [
    "Triangle of Sadness",
    "Turist",
    "Force Majeure",
  ]),
  s("hard", 9, "Vilken film av Ruben Östlund vann Guldpalmen 2022?", "Triangle of Sadness", [
    "The Square",
    "Turist",
    "Play",
  ]),
  s("hard", 10, "Vem regisserade Sånger från andra våningen?", "Roy Andersson", [
    "Ingmar Bergman",
    "Bo Widerberg",
    "Ruben Östlund",
  ]),
  s("hard", 11, "Vilket efternamn hade Greta Garbo från födseln?", "Gustafsson", [
    "Lindström",
    "Bergman",
    "Ekberg",
  ]),
  s("hard", 12, "I vilken stad föddes Greta Garbo?", "Stockholm", ["Göteborg", "Helsingborg", "Malmö"]),
  s("hard", 13, "Vem regisserade den svenska filmen Låt den rätte komma in från 2008?", "Tomas Alfredson", [
    "Daniel Espinosa",
    "Lukas Moodysson",
    "Matt Reeves",
  ]),
  s("hard", 14, "Vad heter landet dit Jonatan och Skorpan kommer i Bröderna Lejonhjärta?", "Nangijala", [
    "Nangilima",
    "Mattisborgen",
    "Katthult",
  ]),
  s("hard", 15, "Vad heter draken i Bröderna Lejonhjärta?", "Katla", ["Tengil", "Karm", "Mårran"]),
  s("hard", 16, "Vad heter Ronja Rövardotters pappa?", "Mattis", ["Borka", "Skalle-Per", "Birk"]),
  s("hard", 17, "Vad kallas pojken som är vän med Karlsson på taket?", "Lillebror", ["Emil", "Jonatan", "Alfred"]),
  s("hard", 18, "Vad heter Pippi Långstrumps pappa?", "Kapten Efraim Långstrump", [
    "Kapten Svarte Bill",
    "Kapten Jack Sparrow",
    "Efrajim Svensson",
  ]),
  s("hard", 19, "Vad heter drängen på Katthult i Emil i Lönneberga?", "Alfred", ["Anton", "Krösa-Maja", "Lillebror"]),
  s("hard", 20, "I vilken bok av Astrid Lindgren heter syskonen Jonatan och Skorpan?", "Bröderna Lejonhjärta", [
    "Mio, min Mio",
    "Ronja Rövardotter",
    "Madicken",
  ]),
  s("hard", 21, "Vad heter ledargåsen i Nils Holgerssons underbara resa?", "Akka", ["Mårten", "Dunfin", "Hacke"]),
  s("hard", 22, "Vem illustrerade många av sagorna i Bland tomtar och troll?", "John Bauer", [
    "Elsa Beskow",
    "Carl Larsson",
    "Jenny Nyström",
  ]),
  s("hard", 23, "Vad heter Tove Janssons bok där Muminfamiljen hittar en hatt som förvandlar saker?", "Trollkarlens hatt", [
    "Kometen kommer",
    "Trollvinter",
    "Pappan och havet",
  ]),
  s("hard", 24, "På vilken ö bodde Ingmar Bergman stora delar av sitt senare liv?", "Fårö", ["Gotland", "Öland", "Ven"]),
  s("hard", 25, "Vilket år dog Stieg Larsson, innan Millenniumböckerna gavs ut?", "2004", ["2001", "2006", "2008"]),
  s("hard", 26, "Vem skrev romanen 1984?", "George Orwell", [
    "Aldous Huxley",
    "Ray Bradbury",
    "George Eliot",
  ]),
  s("hard", 27, "Vem skrev Stolthet och fördom?", "Jane Austen", [
    "Emily Brontë",
    "Mary Shelley",
    "Virginia Woolf",
  ]),
  s("hard", 28, "Vem skrev Frankenstein?", "Mary Shelley", [
    "Bram Stoker",
    "Edgar Allan Poe",
    "Jane Austen",
  ]),
  s("hard", 29, "Vem skrev romanen Dracula, utgiven 1897?", "Bram Stoker", [
    "Mary Shelley",
    "Oscar Wilde",
    "Robert Louis Stevenson",
  ]),
  s("hard", 30, "Vem skrev Don Quijote?", "Miguel de Cervantes", [
    "Lope de Vega",
    "Federico García Lorca",
    "Gabriel García Márquez",
  ]),
  s("hard", 31, "I vilken stad föddes Wolfgang Amadeus Mozart?", "Salzburg", ["Wien", "Leipzig", "Prag"]),
  s("hard", 32, "Vem skrev Den lille prinsen?", "Antoine de Saint-Exupéry", [
    "Jules Verne",
    "Victor Hugo",
    "Albert Camus",
  ]),
];
