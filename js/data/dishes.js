/* Spicele – Gerichte
 * Eine Zeile je Gericht:
 *   id | Name | Region | Grundzutaten | Aromen der Grundzutaten | klassische Gewürze | Gewürzplätze | Zutatenkosten | Preis je Teller | Farbe | Text
 */
(function (S) {
  'use strict';
  const ROH = `
sauerkraut|Sauerkraut mit Kartoffeln|HH|Weißkohl, Kartoffeln, Apfel|dmts2 aitc1 aepfelsaeure2 pyrazin1|kuemmel wacholder lorbeer zwiebel|4|3|9|#D9CF8E|Kümmel macht den Kohl bekömmlich, Wacholder bringt den Wald.
gruene_sosse|Frankfurter Grüne Soße|HH|Saure Sahne, Eier, Kartoffeln|h2s1 hexanal1 isovalerian1|petersilie schnittlauch kerbel gartenkresse borretsch pimpinelle sauerampfer|7|4|12|#9CC36B|Genau sieben Kräuter, darüber wacht ein eigenes EU-Siegel.
gaensebraten|Gänsebraten|HH|Gans, Äpfel, Maronen|pyrazin2 hexanal2 glutamat1|beifuss majoran zwiebel schwarzer_pfeffer orangenschale|5|12|30|#A7622F|Beifuß hilft beim Fett, Majoran beim Duft.
apfelkuchen|Gedeckter Apfelkuchen|HH|Äpfel, Butterteig, Rosinen|hexanal1 damascenon2 maltol2|ceylon_zimt zitronenschale vanille gewuerznelke|4|4|11|#D9A050|Damascenon verbindet Apfel, Rose und Zimt.
lebkuchen|Nürnberger Lebkuchen|HH|Honig, Haselnüsse, Mandeln|phenylethanol2 pyrazin2 benzaldehyd1|ceylon_zimt gewuerznelke kardamom koriandersamen macis sternanis ingwerpulver|7|5|14|#8A4E25|Neun Gewürze waren früher üblich, so viele wie die Musen.
gravad_lachs|Gravad Lachs|NO|Lachs, Zucker, Salz|nonadienal2 octenol1 nacl1|dill weisser_pfeffer wacholder weisser_senf|4|9|24|#F09A78|Die Salz-Zucker-Beize macht den Fisch zart, Dill macht ihn nordisch.
kanelbullar|Zimt-Kardamom-Schnecken|NO|Hefeteig, Butter, Zucker|maltol2 acetylpyrrolin1|kardamom cassia vanille|3|3|9|#C98A4B|Schweden feiert sie am 4. Oktober mit einem eigenen Tag.
rentier|Rentiergulasch|NO|Rentier, Waldpilze, Sahne|glutamat2 octenol2 pyrazin1|wacholder quendel schwarzer_pfeffer lorbeer steinpilz|5|14|34|#7A4630|Waldtiere mit Waldaromen, Pinen auf Pilz.
pesto|Trofie al Pesto|MM|Nudeln, Pinienkerne, Pecorino|hexanal1 glutamat2 apinen1|basilikum knoblauch salz|3|5|15|#6FA03A|Genueser Mörserarbeit. Hitze würde das Linalool zerstören.
risotto_milanese|Risotto alla milanese|MM|Reis, Rindermark, Parmesan|glutamat3 acetylpyrrolin1|safran zwiebel weisser_pfeffer|3|8|26|#EDB52E|Der Legende nach kippte 1574 ein Glasmalerlehrling Safran in den Hochzeitsreis.
bouillabaisse|Bouillabaisse|MM|Felsenfische, Tomaten, Olivenöl|nonadienal1 octenol1 furaneol2 octanal1|safran fenchelsamen orangenschale thymian lorbeer knoblauch|6|14|38|#D9762B|Anethol liebt Fisch, deshalb der Schuss Pastis.
pizza|Pizza Napoletana|MM|Sauerteig, Tomaten, Mozzarella|furaneol2 maltol1 glutamat2 hexenol1|oregano basilikum knoblauch|3|3|12|#D2512B|Carvacrol auf Tomate ist der Duft jeder Pizzeria.
porchetta|Porchetta|MM|Schweinebauch, Weißwein|pyrazin2 glutamat1|fenchelpollen rosmarin knoblauch schwarzer_pfeffer salbei|5|10|28|#B5733C|Mittelitaliens Rollbraten mit wildem Fenchel.
gulasch|Kesselgulasch|KA|Rindfleisch, Zwiebeln, Paprika|glutamat2 pyrazin2 dpds2 ibmp1|paprika_edelsuess kuemmel knoblauch majoran lorbeer|5|8|22|#A63A1C|Gleich viel Zwiebeln wie Fleisch und das Paprikapulver nie anbrennen lassen.
lobio|Lobio|KA|Rote Bohnen, Walnüsse|hexanal2 octenol1 pyrazin1|korianderblatt schabzigerklee tagetes knoblauch bohnenkraut|5|3|11|#7C3A2A|Georgischer Bohnentopf im Tontopf mit Maisbrot.
satsivi|Satsivi|KA|Huhn, Walnusssauce|hexanal2 pyrazin2 glutamat1|tagetes schabzigerklee ceylon_zimt gewuerznelke koriandersamen knoblauch|6|7|21|#D8B071|Festtagshuhn in kalter Walnusssauce.
borschtsch|Borschtsch|KA|Rote Bete, Weißkohl, Rind|geosmin3 dmts1 glutamat1|dill lorbeer knoblauch schwarzer_pfeffer meerrettich|5|4|13|#9B1B3C|Geosmin macht die Rote Bete erdig, Dill hellt sie auf.
koefte|Izgara Köfte|TR|Lammhack, Brot, Zwiebel|pyrazin2 glutamat1 dpds2|kreuzkuemmel pul_biber petersilie sumach oregano|5|6|18|#8D4A2B|Mit Sumachzwiebeln, weil Säure das Fett schneidet.
hummus|Hummus|TR|Kichererbsen, Sesampaste, Zitrone|pyrazin2 furfurylthiol1 zitronensaeure2|kreuzkuemmel knoblauch sumach pul_biber|4|2|10|#E0C48A|Wer ihn erfunden hat, ist diplomatisch ungeklärt.
manakish|Manakish|TR|Fladenbrot, Olivenöl|acetylpyrrolin2 octanal1 maltol1|zatar_kraut sumach sesam salz|4|2|9|#A7A04E|Das Frühstück der Levante.
baklava|Baklava|TR|Filoteig, Pistazien, Sirup|pyrazin1 maltol2 limonen1|kardamom rosenbluete ceylon_zimt zitronenschale|4|6|16|#C99A3E|Vierzig Schichten Teig und ein Hauch Rose.
tajine|Lammtajine mit Backpflaumen|MA|Lamm, Pflaumen, Mandeln|furaneol2 benzaldehyd2 pyrazin1 glutamat1|ceylon_zimt ingwerpulver safran koriandersamen zwiebel|5|10|28|#9B5B2C|Süß und salzig im Kegeltopf.
harira|Harira|MA|Linsen, Kichererbsen, Tomaten|furaneol2 glutamat1 hexanal1|korianderblatt schnittsellerie kurkuma ingwerpulver ceylon_zimt schwarzer_pfeffer|6|3|12|#C8662B|Die Suppe, mit der im Ramadan das Fasten endet.
kebab_chermoula|Fisch mit Chermoula|MA|Dorade, Olivenöl, Zitrone|nonadienal2 limonen1 zitronensaeure1|korianderblatt petersilie kreuzkuemmel knoblauch paprika_edelsuess|5|9|25|#B79A3A|Linalool im Koriandersamen, Decenal im Blatt.
minztee|Marokkanischer Minztee mit Gebäck|MA|Gunpowder-Tee, Zucker, Mandelgebäck|hexenol2 linalool1 benzaldehyd2 gerbstoff1|nana_minze orangenbluete ceylon_zimt|3|2|8|#A9B44C|Drei Gläser: sanft wie das Leben, stark wie die Liebe, bitter wie der Tod.
kabsa|Kabsa|AR|Langkornreis, Huhn, Rosinen|acetylpyrrolin2 glutamat1 furaneol1|kardamom loomi gewuerznelke cassia lorbeer safran|6|7|22|#D59A3C|Nationalgericht der Halbinsel, serviert auf einer Platte für alle.
shuwa|Shuwa|AR|Lammschulter, Dattelessig|pyrazin2 glutamat2 methylbutanal1|koriandersamen kreuzkuemmel kardamom gewuerznelke schwarzer_pfeffer knoblauch|6|12|33|#6B3A22|Omans Festessen gart zwei Tage im Erdofen.
gahwa|Gahwa mit Datteln|AR|Datteln, Wasser|methylbutanal2 furaneol1 maltol1|kaffee kardamom safran gewuerznelke|4|3|11|#B98A3B|Heller Kaffee, der mehr nach Kardamom schmeckt als nach Bohne.
ghormeh_sabzi|Ghormeh Sabzi|IR|Lamm, Kidneybohnen, Kräuter|glutamat1 hexenol2 hexanal1|bockshornkleeblatt petersilie korianderblatt loomi schnittlauch kurkuma|6|8|24|#4A6B2C|Persiens Nationalgericht. Das Sotolon riecht man noch am nächsten Tag.
zereshk_polo|Zereshk Polo|IR|Reis, Huhn, Butter|acetylpyrrolin2 glutamat1|berberitze safran ceylon_zimt rosenbluete kardamom|5|8|25|#E2A63C|Sauer, golden und blumig in einem Bissen.
fesenjan|Fesendschan|IR|Ente, Walnüsse, Granatapfelsirup|hexanal2 aepfelsaeure2 pyrazin1 gerbstoff1|ceylon_zimt kurkuma zwiebel safran golpar|5|11|31|#5E2A1E|Granatapfelsäure hält die Walnuss leicht.
doro_wat|Doro Wat|ET|Huhn, Eier, Würzbutter|glutamat2 h2s1 dpds2|korarima bockshornklee ingwerpulver knoblauch ajowan cayenne schwarzkuemmel|7|7|22|#8E2A16|Zwiebeln ohne Fett rösten, dann Berbere.
kitfo|Kitfo|ET|Rindertatar, Würzbutter|glutamat2 isovalerian1|korarima koseret vogelaugenchili salz|4|10|27|#A32E24|Mitmita und warme Butter auf rohem Rind.
buna|Äthiopische Kaffeezeremonie|ET|Wasser, Popcorn, Zucker|acetylpyrrolin2 maltol1|kaffee korarima tena_adam gewuerznelke|4|2|10|#3A2216|Drei Runden: Abol, Tona, Baraka.
pilau|Pilau Sansibar|ZA|Reis, Rind, Kokosmilch|acetylpyrrolin2 massoia2 glutamat1|gewuerznelke ceylon_zimt kardamom kreuzkuemmel schwarzer_pfeffer knoblauch|6|6|19|#A87A3E|Der Duft jeder Hochzeit an der Swahiliküste.
urojo|Urojo (Sansibar-Mix)|ZA|Mangosuppe, Kartoffeln, Falafel|caren2 zitronensaeure2 pyrazin1|kurkuma ingwer vogelaugenchili tamarinde korianderblatt|5|3|12|#E3B12E|Straßensuppe, in die alles hineinkommt.
jollof|Jollof-Reis|WA|Reis, Tomaten, Paprika|furaneol3 ibmp1 glutamat1|scotch_bonnet lorbeer ingwerpulver thymian zwiebel knoblauch|6|4|15|#D5481F|Ghana und Nigeria streiten sich bis heute um das bessere Rezept.
pfeffersuppe|Pfeffersuppe|WA|Ziege oder Wels, Brühe|glutamat2 octenol1|kalebassenmuskat selimskoerner ashanti_pfeffer baumbasilikum paradieskoerner|5|6|19|#8A4A28|Heilt laut Hausrezept alles von Erkältung bis Liebeskummer.
erdnuss_suppe|Nkatenkwan (Erdnusssuppe)|WA|Erdnüsse, Huhn, Tomaten|pyrazin3 furaneol1 glutamat1|scotch_bonnet ingwer zwiebel dawadawa prekese|5|5|17|#B8763A|Mit Fufu gegessen und immer mit der rechten Hand.
bobotie|Bobotie|SA|Hackfleisch, Eierguss, Aprikosen|decalacton1 linalool1 glutamat1 h2s1|kurkuma lorbeer koriandersamen bockshornklee ingwerpulver tamarinde|6|6|19|#D0923A|Kapmalaiischer Hackauflauf unter Eierkruste.
piri_huhn|Huhn Piri-Piri|SA|Huhn, Zitrone, Öl|pyrazin2 zitronensaeure2 glutamat1|piri_piri knoblauch oregano lorbeer pimenton|5|6|18|#CF4A1E|Von Mosambik über Portugal in die ganze Welt.
malva_pudding|Malva Pudding|SA|Aprikosen, Karamell, Sahne|maltol2 furaneol2 decalacton2|vanille rosengeranie ingwerpulver|3|4|13|#A85A26|Klebriger Kuchen, in den heiß die Sauce gegossen wird.
romazava|Romazava|MG|Zebu, Blattgemüse|glutamat2 hexenol2|parakresse ingwer knoblauch zwiebel|4|5|16|#5E7A34|Die Brèdes mafana lassen den Mund elektrisch prickeln.
enten_vanille|Ente in Vanillesauce|MG|Ente, Rum, Sahne|pyrazin1 vanillin1 glutamat1|vanille voatsiperifery ceylon_zimt gruener_pfeffer|4|12|36|#8C5A30|Vanillin passt zu allem Gebratenen, nicht nur zu Süßem.
rougail|Rougail Saucisse|MG|Räucherwurst, Tomaten|guajacol2 furaneol2 glutamat1|kombava_schale ingwer thymian vogelaugenchili kurkuma|5|5|16|#C2512A|Sonntagsessen auf La Réunion.
butter_chicken|Butter Chicken|NI|Huhn, Tomaten, Sahne|furaneol2 glutamat1 maltol1|bockshornkleeblatt kashmiri_chili kardamom ingwer knoblauch kreuzkuemmel cassia|7|7|22|#E07B2C|Kasuri Methi ist das Geheimnis: Sotolon auf Sahne.
dal|Dal Tadka|NI|Gelbe Linsen, Ghee|hexanal1 isovalerian1 pyrazin1|kurkuma kreuzkuemmel asant knoblauch kashmiri_chili ingwer|6|2|10|#E3B23A|Das Gewürz wird in heißem Ghee geknackt und zischend darübergegossen.
biryani|Hyderabadi Biryani|NI|Basmatireis, Lamm, Joghurt|acetylpyrrolin3 glutamat1 isovalerian1|safran kardamom tejpat macis kewra gruene_minze sternanis|7|11|32|#D98E2B|Versiegelt mit Teig, damit kein Molekül entkommt.
chana_masala|Chana Masala|NI|Kichererbsen, Tomaten|furaneol2 hexanal1|granatapfelkerne amchur kreuzkuemmel koriandersamen ajowan ingwer|6|3|12|#9A5A2A|Sauer durch Granatapfel und Mango.
sambar|Sambar|SI|Straucherbsen, Gemüse|hexanal1 hexenol1 ibmp1|curryblatt tamarinde brauner_senf asant bockshornklee kurkuma|6|3|12|#C9812C|Zum Frühstück mit Dosa und Kokos-Chutney.
fischcurry|Kerala-Fischcurry|SI|Königsmakrele, Kokosmilch|massoia3 nonadienal1 octenol1|malabar_tamarinde curryblatt kurkuma kashmiri_chili ingwer bockshornklee|6|8|24|#C5512A|Kudampuli macht ihn sauer, rauchig und haltbar.
payasam|Payasam|SI|Milch, Reis, Jaggery|maltol3 acetylpyrrolin1 massoia1|kardamom safran speisekampfer kewra|4|4|14|#E8D29A|Tempelspeise, die mit einem Hauch Kampfer beginnt.
mapo_tofu|Mapo Tofu|CN|Tofu, Hackfleisch, Bohnenpaste|glutamat3 pyrazin1 hexanal1|sichuanpfeffer himmelschili ingwer knoblauch schnittknoblauch|5|5|17|#C03A1C|Mala: Sanshool betäubt, Capsaicin brennt.
rotschmor|Rot geschmorter Schweinebauch|CN|Schweinebauch, Sojasauce, Zucker|glutamat3 maltol2 dmts1|sternanis cassia chenpi ingwer cao_guo|5|8|24|#7A2E1A|Anethol verstärkt mit Schwefel den Fleischgeschmack.
wonton|Wantan in rotem Öl|CN|Teigtaschen, Schwein, Essig|glutamat2 acetylpyrrolin1|himmelschili sichuanpfeffer schwarzer_sesam knoblauch zicao|5|4|15|#D13B1F|Das Öl wird mit einem Dutzend Gewürzen aromatisiert.
unagi|Unagi Kabayaki|JP|Aal, Sojasauce, Mirin|glutamat3 guajacol2 maltol1|sansho sesam nori|3|15|40|#6B3318|Sansho schneidet durch das Fett des Aals.
sashimi|Sashimi-Teller|JP|Thunfisch, Rettich, Sojasauce|glutamat3 nonadienal1 aitc1|wasabi shiso_gruen myoga wasserpfeffer|4|16|42|#C94A55|Jede Beilage hat eine Aufgabe: Schärfe, Duft, Frische.
kimchi_jjigae|Kimchi-Eintopf|JP|Kimchi, Schwein, Tofu|dmts3 glutamat2 aepfelsaeure1|gochugaru knoblauch ingwer schnittknoblauch perillasamen|5|5|16|#C8361C|Alter Kimchi gibt den besten Eintopf.
dashi_nudeln|Udon in Dashi|JP|Udon, Sojasauce, Frühlingszwiebel|glutamat2 dpds1 maltol1|kombu shiitake yuzu mitsuba|4|4|14|#C9A96A|Kombu und Shiitake: Umami mal Umami ergibt achtmal Umami.
tom_kha|Tom Kha Gai|TH|Huhn, Kokosmilch, Pilze|massoia3 octenol2 glutamat1|galgant zitronengras makrutblatt korianderblatt vogelaugenchili|5|5|17|#F0E2BE|Citral, Citronellal und Galgant: die heilige Dreifaltigkeit Thailands.
gruenes_curry|Grünes Curry|TH|Huhn, Kokosmilch, Auberginen|massoia3 hexenol1 glutamat1|thai_basilikum makrutblatt zitronengras galgant korianderwurzel vogelaugenchili truthahnbeere|7|6|20|#8FA94A|Grün durch frische Chilis und milder ist es deshalb nicht.
pho|Phở Bò|TH|Rinderbrühe, Reisnudeln|glutamat3 pyrazin1 acetylpyrrolin1|sternanis saigon_zimt cao_guo ingwer zwiebel langer_koriander|6|7|21|#A8763E|Ingwer und Zwiebel werden erst schwarz gegrillt.
pad_krapao|Pad Krapao|TH|Schweinehack, Fischsauce, Spiegelei|glutamat3 h2s1 pyrazin1|tulsi vogelaugenchili knoblauch|3|4|14|#7F4A22|Die Antwort auf die Frage, was man heute isst.
bun_cha|Bún Chả|TH|Schweinefleisch, Reisnudeln, Fischsauce|guajacol2 glutamat2 zitronensaeure1|vietnamesische_melisse shiso_rot vogelaugenchili knoblauch gruene_minze|5|5|17|#B9783E|Gegrilltes in Brühe und dazu ein Berg Kräuter.
rendang|Rendang|ID|Rind, Kokosmilch|massoia3 pyrazin2 glutamat1|galgant zitronengras kurkuma salam vogelaugenchili sternanis kemiri|7|9|28|#5A2F1A|Vier Stunden rühren, bis die Kokosmilch wieder Öl ist.
rawon|Rawon|ID|Rind, Bohnensprossen|glutamat2 hexenol1 pyrazin1|kluwak zitronengras makrutblatt galgant koriandersamen|5|6|20|#241A16|Ostjavas schwarze Suppe.
sate|Sate mit Erdnusssauce|ID|Huhn, Erdnüsse, Palmzucker|pyrazin3 maltol2 guajacol1|gewuerzlilie koriandersamen knoblauch tamarinde makrutblatt|5|5|17|#A8662E|Kencur in der Sauce unterscheidet gut von sehr gut.
buschlamm|Lamm in Buschkruste|AU|Lammkarree, Macadamia|pyrazin2 hexanal1 glutamat1|tasmanischer_pfeffer akaziensamen zitronenmyrte salzbusch|4|13|37|#7D4A33|Röstaromen der Akazie auf Röstaromen des Lamms.
barramundi|Barramundi im Paperbark|AU|Barramundi, Butter|nonadienal1 guajacol1 isovalerian1|zitronenmyrte fingerlimette horopito|3|12|34|#D8C79A|In Teebaumrinde über Glut gegart.
pavlova|Pavlova|AU|Baiser, Sahne, Passionsfrucht|maltol2 furaneol1 octylacetat1|tahiti_vanille erdbeereukalyptus rosa_pfeffer|3|5|17|#F6E6DA|Australien und Neuseeland beanspruchen sie beide.
mole_negro|Mole Negro|MX|Truthahn, Schokolade, Tortilla|methylbutanal2 pyrazin3 glutamat1|pasilla ancho kakao ceylon_zimt gewuerznelke avocadoblatt sesam|7|9|30|#2E1812|Über dreißig Zutaten und mindestens ein Tag Arbeit.
cochinita|Cochinita Pibil|MX|Schwein, Bitterorange, Bananenblatt|limonen1 zitronensaeure2 pyrazin1|annatto mexikanischer_oregano piment kreuzkuemmel habanero knoblauch|6|7|22|#D0541C|Im Erdofen gegart und in Yucatán sonntags früh gegessen.
frijoles|Frijoles de la Olla|MX|Schwarze Bohnen, Mais|hexanal2 octenol1 acetylpyrrolin1|epazote knoblauch zwiebel avocadoblatt|4|2|9|#3A2A2A|Ascaridol gegen Blähungen und für den Geschmack.
tacos_pastor|Tacos al Pastor|MX|Schwein, Ananas, Maistortilla|furaneol3 acetylpyrrolin1 guajacol1|guajillo annatto mexikanischer_oregano korianderblatt zwiebel|5|5|17|#D9622A|Libanesischer Drehspieß trifft mexikanische Chilis.
jerk_chicken|Jerk Chicken|KB|Huhn, Limette, Pimentholz|guajacol2 pyrazin1 zitronensaeure1|piment scotch_bonnet thymian ingwer muskatnuss zwiebel|6|6|20|#6E3219|Erfunden von entflohenen Versklavten in Jamaikas Bergen.
colombo|Colombo de Cabri|KB|Ziege, Kürbis, Kokosmilch|glutamat1 massoia1 ionon1|kurkuma koriandersamen kreuzkuemmel bockshornklee brauner_senf habanero|6|7|21|#C78F2E|Tamilische Arbeiter brachten das Curry nach Guadeloupe.
rum_kuchen|Karibischer Rumkuchen|KB|Trockenfrüchte, Rum, Zucker|methylbutanal2 vanillin1 furaneol2|muskatnuss piment vanille ceylon_zimt pomeranzenschale|5|6|19|#4B2516|Die Früchte liegen ein Jahr im Rum.
ceviche|Ceviche|SD|Seebarsch, Limette, Süßkartoffel|zitronensaeure3 nonadienal1 limonen1|aji_amarillo korianderblatt zwiebel ingwer|4|8|25|#F2C27A|Säure gart ohne Hitze, der Sud heißt Tigermilch.
anticuchos|Anticuchos|SD|Rinderherz, Essig, Mais|glutamat2 guajacol2 pyrazin1|aji_panca kreuzkuemmel knoblauch huacatay|4|5|16|#7A2418|Straßenspieß Limas mit grüner Huacatay-Sauce.
tacaca|Tacacá|SD|Maniokbrühe, Garnelen|glutamat2 zitronensaeure1 octenol1|parakresse malagueta langer_koriander knoblauch|4|5|17|#D9B43A|Amazonassuppe, bei der die Lippen einschlafen.
brigadeiro_tonka|Tonka-Panna-Cotta|SD|Sahne, Karamell, Cupuaçu|maltol2 furaneol1 octylacetat1|tonkabohne vanille kakao|3|4|15|#D8B98C|Cumarin und Vanillin, das Fougère-Parfüm auf dem Löffel.
gumbo|Gumbo|US|Huhn, Räucherwurst, Okra|guajacol2 pyrazin2 glutamat1 hexenol1|file cayenne thymian lorbeer schnittsellerie schwarzer_pfeffer|6|7|22|#5A3518|Die Mehlschwitze muss die Farbe eines alten Pennys haben.
pumpkin_pie|Pumpkin Pie|US|Kürbis, Sahne, Mürbeteig|ionon2 maltol2 hexanal1|korintje_zimt ingwerpulver muskatnuss gewuerznelke piment|5|4|13|#C96A1E|Pumpkin Spice enthält keinen Kürbis, der Kuchen schon.
bbq_ribs|Barbecue Ribs|US|Schweinerippchen, Melasse|guajacol3 syringol2 maltol2 pyrazin1|pimenton chipotle brauner_senf knoblauch rauchsalz|5|8|25|#6A2414|Zwölf Stunden bei 110 Grad. Syringol bindet am Fett.
succotash|Three-Sisters-Eintopf|US|Mais, Bohnen, Kürbis|acetylpyrrolin2 hexanal1 ionon1|wilde_monarde gewuerzstrauch ramps hatch_chili|4|3|13|#D9A441|Mais, Bohne und Kürbis wachsen zusammen und schmecken auch so.
`;
  S.GERICHTE = {};
  ROH.trim().split('\n').forEach(function (z) {
    const f = z.split('|');
    const basis = {};
    f[4].split(' ').forEach(function (a) { basis[a.slice(0, -1)] = Number(a.slice(-1)); });
    S.GERICHTE[f[0]] = {
      id: f[0], name: f[1], region: f[2], zutaten: f[3], basis: basis,
      klassisch: f[5].split(' '),
      plaetze: Number(f[6]), kosten: Number(f[7]), preis: Number(f[8]), farbe: f[9], text: f[10]
    };
  });
})(globalThis.Spicele = globalThis.Spicele || {});
