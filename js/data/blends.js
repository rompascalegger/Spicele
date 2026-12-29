/* Spicele – Traditionelle Gewürzmischungen
 * Eine Zeile je Mischung:
 *   id | Name | Region | Pflichtgewürze | übliche Ergänzungen | Text
 * Erkannt wird eine Mischung, wenn alle Pflichtgewürze enthalten sind und höchstens ein fremdes Gewürz dabei ist.
 */
(function (S) {
  'use strict';
  const ROH = `
garam_masala|Garam Masala|NI|kardamom gewuerznelke ceylon_zimt kreuzkuemmel schwarzer_pfeffer koriandersamen|schwarzer_kardamom macis muskatnuss tejpat cassia|Heiße Mischung: Sie wärmt den Körper und kommt erst am Ende ins Gericht.
currypulver|Madras-Currypulver|SI|kurkuma koriandersamen kreuzkuemmel bockshornklee|schwarzer_pfeffer cayenne ingwerpulver brauner_senf curryblatt kashmiri_chili|Eine britische Erfindung nach südindischem Vorbild.
panch_phoron|Panch Phoron|NI|bockshornklee schwarzkuemmel kreuzkuemmel fenchelsamen brauner_senf|radhuni|Bengalens Fünf-Samen-Mischung bleibt immer ganz.
chaat_masala|Chaat Masala|NI|amchur kala_namak kreuzkuemmel|asant schwarzer_pfeffer ajowan koriandersamen granatapfelkerne ingwerpulver|Sauer, salzig und schweflig, gestreut über Obst und Straßensnacks.
tandoori_masala|Tandoori Masala|NI|kashmiri_chili ingwerpulver kreuzkuemmel koriandersamen|bockshornkleeblatt kardamom gewuerznelke macis schwarzer_pfeffer|Färbt das Huhn im Lehmofen rot.
sambar_podi|Sambar-Pulver|SI|koriandersamen bockshornklee kashmiri_chili asant|kurkuma schwarzer_pfeffer curryblatt kreuzkuemmel brauner_senf|Geröstet und mit Linsen gemahlen.
goda_masala|Goda Masala|SI|steinblume nagkesar koriandersamen cassia|gewuerznelke sesam kreuzkuemmel tejpat schwarzer_pfeffer|Süß-dunkle Mischung aus Maharashtra.
chai_masala|Chai Masala|NI|kardamom ingwerpulver ceylon_zimt gewuerznelke|schwarzer_pfeffer fenchelsamen sternanis muskatnuss cassia|Ohne sie ist Chai nur Tee.
vadouvan|Vadouvan|SI|schalotte knoblauch bockshornklee kurkuma|curryblatt brauner_senf kreuzkuemmel kardamom|Französisch-indische Mischung aus Pondicherry.
fuenf_gewuerze|Fünf-Gewürze-Pulver|CN|sternanis cassia fenchelsamen gewuerznelke sichuanpfeffer|chenpi ingwerpulver|Für die fünf Elemente: Holz, Feuer, Erde, Metall, Wasser.
dreizehn_gewuerze|Dreizehn-Gewürze-Pulver|CN|sternanis cassia sichuanpfeffer cao_guo sha_ren bai_zhi|fenchelsamen gewuerznelke chenpi ingwerpulver kleiner_galgant muskatnuss kravanh|Shísān Xiāng, seit der Song-Dynastie in Henan.
shichimi|Shichimi Tōgarashi|JP|gochugaru sansho schwarzer_sesam nori|chenpi mohn ingwerpulver sesam yuzu shiso_rot vogelaugenchili|Sieben Geschmäcker, seit 1625 in Edo verkauft.
gomasio|Gomasio|JP|sesam salz||Zwei Zutaten, ein Klassiker der makrobiotischen Küche.
furikake|Furikake|JP|nori sesam salz|shiso_rot kombu shiitake schwarzer_sesam yuzu|Streuwürze für Reis, einst gegen Kalziummangel erfunden.
yuzu_kosho|Yuzu Koshō|JP|yuzu salz jalapeno|vogelaugenchili|Fermentierte Paste aus Kyūshū.
ras_el_hanout|Ras el-Hanout|MA|rosenbluete kubebe kardamom ceylon_zimt muskatnuss|paradieskoerner galgant kurkuma ingwerpulver gewuerznelke lavendel macis moenchspfeffer iriswurzel langer_pfeffer zypergras piment|Das Beste des Ladens, je nach Händler bis zu hundert Zutaten.
la_kama|La Kama|MA|ingwerpulver kurkuma ceylon_zimt weisser_pfeffer|muskatnuss kubebe schwarzer_pfeffer|Fünf Gewürze aus Tanger für Tajines.
harissa|Harissa|MA|cayenne kuemmel koriandersamen knoblauch salz|kreuzkuemmel pimenton nana_minze guajillo rosenbluete|Tunesiens Chilipaste ist immaterielles UNESCO-Kulturerbe.
tabil|Tabil|MA|koriandersamen kuemmel knoblauch cayenne|kreuzkuemmel fenchelsamen|Heißt auf Arabisch schlicht Koriander.
chermoula|Chermoula|MA|korianderblatt knoblauch kreuzkuemmel|petersilie paprika_edelsuess zitronenschale safran koriandersamen|Marinade für jeden Fisch zwischen Agadir und Algier.
baharat|Baharat|TR|schwarzer_pfeffer kreuzkuemmel koriandersamen piment|gewuerznelke cassia kardamom paprika_edelsuess muskatnuss|Bedeutet einfach Gewürze.
zatar|Za’atar|TR|zatar_kraut sumach sesam|salz thymian oregano majoran|Mit Olivenöl auf Brot, vor Prüfungen auch als Hirnnahrung.
dukkah|Dukkah|TR|sesam koriandersamen kreuzkuemmel|schwarzer_pfeffer salz fenchelsamen schwarzkuemmel nana_minze|Ägyptische Nussmischung zum Dippen.
advieh|Advieh|IR|rosenbluete ceylon_zimt kardamom kreuzkuemmel|loomi kurkuma muskatnuss golpar safran koriandersamen|Persiens blumige Antwort auf Garam Masala.
hawaij|Hawaij|AR|kurkuma schwarzer_pfeffer kreuzkuemmel kardamom|koriandersamen gewuerznelke safran|Jemenitische Mischung, für Kaffee gibt es eine eigene.
bezar|Bezar|AR|loomi koriandersamen kreuzkuemmel cassia|kurkuma fenchelsamen schwarzer_pfeffer cayenne kardamom|Mischung der Emirate mit schwarzer Limette.
berbere|Berbere|ET|cayenne korarima bockshornklee ajowan|ingwerpulver koriandersamen piment gewuerznelke cassia schwarzkuemmel besobela knoblauch tena_adam|Das Rückgrat jeder äthiopischen Wat.
mitmita|Mitmita|ET|vogelaugenchili korarima gewuerznelke salz|cassia kreuzkuemmel ingwerpulver|Schärfer als Berbere, für Kitfo.
niter_kibbeh|Niter-Kibbeh-Gewürz|ET|koseret besobela korarima|bockshornklee kurkuma knoblauch ingwer schwarzkuemmel|Würzt geklärte Butter.
suya|Suya-Gewürz|WA|ingwerpulver paradieskoerner cayenne|zwiebel knoblauch selimskoerner njangsa salz kalebassenmuskat|Yaji der Hausa für Grillspieße, mit gemahlenem Erdnusskuchen.
tsire|Tsire|WA|paradieskoerner gewuerznelke ingwerpulver cassia|cayenne salz muskatnuss piment|Westafrikanischer Spieß in Nusskruste.
mbongo|Mbongo-Mischung|WA|alligatorpfeffer knoblauchbaum njangsa|kalebassenmuskat ingwer ashanti_pfeffer|Kameruns pechschwarze Sauce der Bassa.
cape_malay|Kapmalaiische Mischung|SA|kurkuma koriandersamen kreuzkuemmel kardamom fenchelsamen|cassia ingwerpulver bockshornklee gewuerznelke schwarzer_pfeffer|Gewürze der Versklavten aus Java und Malabar in Bo-Kaap.
piri_mix|Piri-Piri-Mischung|SA|piri_piri knoblauch zitronenschale|oregano pimenton salz lorbeer|Nationalstolz Mosambiks.
sansibar_pilau|Pilau Masala|ZA|gewuerznelke kardamom kreuzkuemmel schwarzer_pfeffer ceylon_zimt|ingwerpulver knoblauch|Das Swahili-Hochzeitsgewürz.
massale|Massalé|MG|koriandersamen kreuzkuemmel bockshornklee gewuerznelke schwarzer_pfeffer brauner_senf|kurkuma muskatnuss ceylon_zimt vogelaugenchili curryblatt|Das Currypulver La Réunions, frisch geröstet für Ziegenragout.
rhum_arrange|Rhum arrangé|MG|vanille orangenschale ceylon_zimt|sternanis ingwer kardamom gewuerznelke|Ansatzgewürz für Rum. Jede Familie auf La Réunion hütet ihr Rezept.
khmeli_suneli|Chmeli Suneli|KA|schabzigerklee koriandersamen tagetes bohnenkraut|dill majoran lorbeer petersilie basilikum gruene_minze ysop schwarzer_pfeffer schnittsellerie|Heißt übersetzt trockene Würze.
swanisches_salz|Swanisches Salz|KA|salz knoblauch schabzigerklee tagetes|koriandersamen dillsamen cayenne kuemmel|Aus den Wehrdörfern Swanetiens.
scharena_sol|Scharena Sol|KA|bohnenkraut paprika_edelsuess salz|bockshornklee quendel schabzigerklee|Bulgariens buntes Salz.
herbes_provence|Herbes de Provence|MM|thymian rosmarin bergbohnenkraut oregano|lavendel lorbeer majoran salbei bohnenkraut|Der Name stammt aus den 1970ern, die Kräuter sind älter.
fines_herbes|Fines Herbes|MM|petersilie schnittlauch kerbel estragon||Escoffiers Quartett für Omelette.
bouquet_garni|Bouquet garni|MM|petersilie thymian lorbeer|schnittsellerie rosmarin liebstoeckel|Zusammengebunden, damit man es wieder findet.
quatre_epices|Quatre Épices|MM|weisser_pfeffer muskatnuss gewuerznelke ingwerpulver|ceylon_zimt schwarzer_pfeffer|Vier Gewürze für Pasteten und Wurst.
ital_kraeuter|Italienische Kräuter|MM|basilikum oregano thymian rosmarin|salbei majoran knoblauch|In Italien selbst mischt sie niemand.
lebkuchengewuerz|Lebkuchengewürz|HH|ceylon_zimt gewuerznelke piment koriandersamen sternanis|kardamom ingwerpulver muskatnuss macis fenchelsamen anis cassia|Weihnachten in Molekülen.
spekulatius|Spekulatiusgewürz|HH|cassia gewuerznelke kardamom macis|muskatnuss ingwerpulver weisser_pfeffer koriandersamen ceylon_zimt|Dank der Ostindien-Kompanie ist es niederländisches Alltagsgebäck.
gluehwein|Glühweingewürz|HH|cassia gewuerznelke orangenschale sternanis|kardamom piment zitronenschale ceylon_zimt|Nie über 78 Grad erhitzen.
brotgewuerz|Brotgewürz|HH|kuemmel fenchelsamen koriandersamen anis|schabzigerklee|Hält das Bauernbrot saftig und den Bauch ruhig.
gruene_sosse_kraeuter|Grüne-Soße-Kräuter|HH|petersilie schnittlauch kerbel gartenkresse borretsch pimpinelle sauerampfer||Sieben Kräuter, kein achtes.
wurstgewuerz|Bratwurstgewürz|HH|majoran weisser_pfeffer macis|kuemmel piment knoblauch ingwerpulver zitronenschale salz|In Nürnberg seit 1313 streng geregelt.
gravad_mix|Graved-Mischung|NO|dill salz weisser_pfeffer|wacholder koriandersamen fenchelsamen weisser_senf|Dazu gleich viel Zucker und zwei Tage Geduld.
aquavit|Aquavit-Botanicals|NO|kuemmel dillsamen|fenchelsamen koriandersamen anis zitronenschale paradieskoerner|Manche Fässer kreuzen zur Reife zweimal den Äquator.
gin|Gin-Botanicals|NO|wacholder koriandersamen engelwurz|zitronenschale orangenschale kardamom iriswurzel kubebe paradieskoerner suessholz cassia|Pinen, Linalool und Limonen im Gleichgewicht.
rote_currypaste|Rote Currypaste|TH|vogelaugenchili zitronengras galgant korianderwurzel kombava_schale|schalotte knoblauch weisser_pfeffer koriandersamen kreuzkuemmel|Im Steinmörser, bis der Arm schmerzt.
gruene_currypaste|Grüne Currypaste|TH|vogelaugenchili zitronengras galgant korianderblatt|knoblauch schalotte kombava_schale kreuzkuemmel koriandersamen thai_basilikum korianderwurzel weisser_pfeffer|Grün durch junge Chilis und Koriander.
pho_gewuerz|Phở-Gewürz|TH|sternanis saigon_zimt gewuerznelke|cao_guo koriandersamen fenchelsamen ingwer|Wird trocken geröstet, bis die Nachbarn klopfen.
bumbu_bali|Base Genep|ID|gewuerzlilie galgant kurkuma ingwer knoblauch|schalotte vogelaugenchili kemiri zitronengras koriandersamen schwarzer_pfeffer muskatnuss gewuerznelke salam|Balis vollständige Paste steht für die vier Himmelsrichtungen.
rempah|Rempah Rendang|ID|galgant zitronengras kurkuma vogelaugenchili|kemiri schalotte knoblauch ingwer salam makrutblatt|In Kokosöl gebraten, bis sich das Öl trennt.
jamu|Jamu-Mischung|ID|kurkuma temulawak ingwer|tamarinde gewuerzlilie zitronengras java_langpfeffer|Traditionsgetränk, UNESCO-Kulturerbe seit 2023.
bush_dukkah|Busch-Dukkah|AU|akaziensamen zitronenmyrte tasmanischer_pfeffer|salzbusch sesam akudjura koriandersamen|Macadamia statt Haselnuss.
bush_bbq|Outback-Rub|AU|akudjura akaziensamen salzbusch|pfefferblatt zitronenmyrte dorrigopfeffer knoblauch|Rauch und Karamell vom Roten Zentrum.
recado_rojo|Recado Rojo|MX|annatto mexikanischer_oregano kreuzkuemmel knoblauch|piment gewuerznelke schwarzer_pfeffer cassia ceylon_zimt|Die rote Paste Yucatáns.
mole_mix|Mole-Mischung|MX|ancho pasilla kakao ceylon_zimt|guajillo sesam gewuerznelke anis schwarzer_pfeffer chipotle avocadoblatt|Schokolade ist Gewürz, nicht Süßigkeit.
chili_powder|Tex-Mex-Chilipulver|US|ancho kreuzkuemmel mexikanischer_oregano knoblauch|cayenne koriandersamen paprika_edelsuess zwiebel salz oregano|Für Chili con Carne, das in Texas ohne Bohnen auskommt.
tajin|Chili-Limetten-Salz|MX|arbol salz|guajillo loomi pasilla zitronenschale|Auf Mango, Gurke und den Rand des Glases.
jerk|Jerk-Gewürz|KB|piment scotch_bonnet thymian|muskatnuss ingwer ceylon_zimt gewuerznelke knoblauch zwiebel schwarzer_pfeffer ingwerpulver|Ein Erbe der Taíno und der Maroons.
colombo_mix|Poudre de Colombo|KB|kurkuma koriandersamen brauner_senf bockshornklee|kreuzkuemmel schwarzer_pfeffer ingwerpulver knoblauch|Mit geröstetem Reis gemahlen.
sazon|Sazón|KB|annatto koriandersamen kreuzkuemmel knoblauch|oregano salz schwarzer_pfeffer langer_koriander kurkuma|Färbt den Reis Puerto Ricos orange.
merken|Merkén|SD|chipotle koriandersamen salz|kreuzkuemmel aji_panca|Geräucherte Chiliwürze der Mapuche, eigentlich aus der Chili Cacho de Cabra.
chimichurri|Chimichurri|SD|petersilie oregano knoblauch|cayenne lorbeer aji_panca pul_biber salz malagueta|Argentiniens Antwort auf ein Kilo Rind.
aji_verde|Ají Verde|SD|huacatay aji_amarillo knoblauch|korianderblatt salz|Die grüne Sauce zum Pollo a la Brasa.
cajun|Cajun-Gewürz|US|cayenne thymian paprika_edelsuess knoblauch|oregano zwiebel schwarzer_pfeffer weisser_pfeffer salz mexikanischer_oregano pimenton|Ländlicher Verwandter der kreolischen Küche.
crab_boil|Chesapeake-Bay-Gewürz|US|selleriesamen paprika_edelsuess lorbeer|weisser_senf piment ingwerpulver macis cayenne schwarzer_pfeffer salz|Erfunden 1939 von einem deutschen Flüchtling in Baltimore.
pumpkin_spice|Pumpkin Spice|US|korintje_zimt ingwerpulver muskatnuss gewuerznelke|piment macis cassia ceylon_zimt|Herbst in Pulverform.
bbq_rub|Barbecue Rub|US|pimenton chipotle knoblauch|brauner_senf rauchsalz zwiebel schwarzer_pfeffer kreuzkuemmel cayenne selleriesamen|Einreiben, warten, räuchern.
absinth|Absinth-Kräuter|HH|wermut anis fenchelsamen|ysop zitronenmelisse sternanis engelwurz|Die grüne Fee aus dem Val-de-Travers.
grut|Grut|NO|gagelstrauch schafgarbe|sumpfporst wacholder beifuss|So schmeckte Bier vor dem Hopfen.
`;
  S.MISCHUNGEN = {};
  ROH.trim().split('\n').forEach(function (z) {
    const f = z.split('|');
    S.MISCHUNGEN[f[0]] = {
      id: f[0], name: f[1], region: f[2], kern: f[3].split(' '), extra: f[4] ? f[4].split(' ') : [], text: f[5]
    };
  });
})(globalThis.Spicele = globalThis.Spicele || {});
