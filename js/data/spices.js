/* Spicele – Gewürzbibliothek
 *
 * Eine Zeile je Gewürz:
 *   id | Name | Botanischer Name | Familie | Teil | Farbe | Regionen (erste = Ursprung oder Hauptgebiet) | Anbau | Preis | Aromen | Text | Hinweis (optional)
 *
 * Anbau: Buchstabe 1 = Wuchsform (k Kraut, s Samenpflanze, w Wurzel/Knolle, b Strauch, B Baum),
 *        Buchstabe 2 = Klima (g gemäßigt, m mediterran/trocken, t tropisch), "-" = nur Sammeln.
 * Aromen: Molekül-ID mit Gewicht 1 (Begleitnote), 2 (prägend) oder 3 (Leitaroma).
 */
(function (S) {
  'use strict';

  const ROH = `
# Pfeffer und pfefferartige
schwarzer_pfeffer|Schwarzer Pfeffer|Piper nigrum|Pfeffergewächse|beere|#3A2E28|SI ID TH MG ZA|bt|5|piperin3 rotundon2 caryophyllen2 limonen1 sabinen1|Unreif geerntet und getrocknet. Rotundon, dasselbe Molekül wie im Syrah, macht den Pfefferduft.
weisser_pfeffer|Weißer Pfeffer|Piper nigrum|Pfeffergewächse|beere|#D9CDB4|ID SI TH|bt|7|piperin3 rotundon1 caryophyllen1|Reif geerntet und in Wasser geschält. Schärfer, aber weniger duftig als schwarzer.
gruener_pfeffer|Grüner Pfeffer|Piper nigrum|Pfeffergewächse|beere|#7C8B3F|MG SI TH|bt|7|piperin2 sabinen2 limonen1 hexenol1|Unreife Beeren, in Lake oder gefriergetrocknet. Klassisch zur Pfefferrahmsauce.
roter_pfeffer|Roter Pfeffer|Piper nigrum|Pfeffergewächse|beere|#9C3322|SI TH|bt|14|piperin3 rotundon1 limonen1 furaneol1|Voll ausgereifte, ungeschälte Beeren mit süßlicher Fruchtnote. Selten im Handel.
tellicherry|Tellicherry-Pfeffer|Piper nigrum (Malabar)|Pfeffergewächse|beere|#2E211B|SI|bt|12|piperin3 rotundon3 caryophyllen1 pyrazin1|Besonders große, spät gepflückte Beeren von der Malabarküste.
kampot|Kampot-Pfeffer|Piper nigrum (Kampot)|Pfeffergewächse|beere|#40231B|TH|bt|16|piperin3 rotundon2 cineol1 linalool1|Aus Kambodscha, geschützte Herkunft. Blumig mit einem Hauch Eukalyptus.
langer_pfeffer|Langer Pfeffer|Piper longum|Pfeffergewächse|schote|#5B4234|NI SI ET|bt|11|piperin3 caryophyllen2 bisabolen1 zingiberen1|Kostete in Rom laut Plinius fast viermal so viel wie schwarzer Pfeffer.
java_langpfeffer|Javanischer Langpfeffer|Piper retrofractum|Pfeffergewächse|schote|#6A3F2C|ID TH|bt|11|piperin3 caryophyllen2 germacren1|Schärfer als der indische Verwandte und wichtige Zutat indonesischer Jamu.
kubebe|Kubebenpfeffer|Piper cubeba|Pfeffergewächse|beere|#4A3A33|ID MA|bt|10|sabinen2 cadinen2 caryophyllen1 cineol1|Der Stielpfeffer. Kühl-kampfrig und fester Bestandteil von Ras el-Hanout.
voatsiperifery|Voatsiperifery|Piper borbonense|Pfeffergewächse|beere|#3F2A1E|MG|-|24|piperin2 sabinen2 phellandren2 geosmin1|Wilder Kletterpfeffer. Wird in den Baumkronen Madagaskars von Hand gepflückt.
ashanti_pfeffer|Ashanti-Pfeffer (Uziza)|Piper guineense|Pfeffergewächse|beere|#54392D|WA|bt|9|piperin2 caryophyllen2 bpinen2 dillapiol1|Westafrikas eigener Pfeffer. Auch die Blätter würzen Suppen.
rosa_pfeffer|Rosa Pfeffer|Schinus terebinthifolia|Sumachgewächse|beere|#D65A6A|SD MG|Bt|9|phellandren3 caren2 apinen2 limonen1|Kein echter Pfeffer, sondern ein Verwandter von Sumach und Pistazie.
peru_pfeffer|Peruanischer Pfeffer (Molle)|Schinus molle|Sumachgewächse|beere|#C9566B|SD MX|Bt|7|phellandren3 myrcen2 limonen1|Die Inka brauten aus den Beeren ein Bier, die Chicha de molle.
sichuanpfeffer|Roter Sichuanpfeffer|Zanthoxylum bungeanum|Rautengewächse|beere|#B0413E|CN|bg|10|sanshool3 linalool2 linalylacetat2 limonen1|Kribbelt, statt zu brennen. Die Schärfeart heißt in China má.
gruener_sichuanpfeffer|Grüner Sichuanpfeffer|Zanthoxylum schinifolium|Rautengewächse|beere|#6F8B45|CN JP|bg|12|sanshool3 linalool3 limonen1|Frischer und noch betäubender als der rote Verwandte.
sansho|Sansho|Zanthoxylum piperitum|Rautengewächse|beere|#8B9A3C|JP|bg|18|sanshool3 citronellal2 limonen2 geranylacetat1|Japans zitronig-kribbelnder Pfeffer, klassisch zu gegrilltem Aal.
kinome|Kinome (Sansho-Blatt)|Zanthoxylum piperitum|Rautengewächse|blatt|#5D9A3A|JP|bg|12|citronellal2 sanshool1 hexenol2|Junge Sansho-Blätter. Man klatscht sie zwischen den Händen, damit sie duften.
timut|Timut-Pfeffer|Zanthoxylum armatum|Rautengewächse|beere|#4C2F2F|NI|bm|15|sanshool3 linalool2 limonen2 nootkaton1|Aus dem Himalaya, mit deutlicher Grapefruit-Note.
andaliman|Andaliman|Zanthoxylum acanthopodium|Rautengewächse|beere|#4F5B2A|ID|bt|17|sanshool3 geranylacetat2 limonen2 citronellal1|Der Batak-Pfeffer Nordsumatras: Limette, Mandarine und Kribbeln.
tirphal|Tirphal|Zanthoxylum rhetsa|Rautengewächse|beere|#5E4632|SI TH|Bt|9|sanshool2 sabinen3 limonen2|Von der Konkanküste, fast nur für Fischcurry verwendet. In Vietnam heißt er Mắc khén.
makhwaen|Makhwaen|Zanthoxylum myriacanthum|Rautengewächse|beere|#51402F|TH|Bt|11|limonen2 sabinen2 sanshool2 terpineol1|Nordthailands Bergpfeffer, typisch für Laab nach Lanna-Art.
paradieskoerner|Paradieskörner|Aframomum melegueta|Ingwergewächse|samen|#7A4A30|WA|bt|11|paradol3 gingerol1 humulen2 caryophyllen1|Der Name war mittelalterliches Marketing: Händler behaupteten, sie stammten aus dem Garten Eden.
alligatorpfeffer|Alligatorpfeffer (Mbongo)|Aframomum citratum|Ingwergewächse|samen|#5F3D2A|WA|bt|10|paradol2 geraniol2 linalool1|Ganze Kapseln mit höckriger Schale. Grundlage des kamerunischen Mbongo Tchobi.
selimskoerner|Selimskörner (Kani-Pfeffer)|Xylopia aethiopica|Annonengewächse|schote|#3C2A22|WA ET|Bt|8|bpinen3 cineol2 guajacol1 germacren1|Oft über Rauch getrocknet. Würzt im Senegal den Café Touba.
tasmanischer_pfeffer|Tasmanischer Pfeffer|Tasmannia lanceolata|Winteragewächse|beere|#2C2438|AU|bm|18|polygodial3 caryophyllen1 linalool1|Färbt Saucen violett. Schärfe ohne Piperin.
pfefferblatt|Tasmanisches Pfefferblatt|Tasmannia lanceolata|Winteragewächse|blatt|#5E7347|AU|bm|12|polygodial2 cineol1 eugenol1 caryophyllen1|Das getrocknete Blatt ist milder und krautiger als die Beere.
dorrigopfeffer|Dorrigo-Pfeffer|Tasmannia stipitata|Winteragewächse|beere|#373052|AU|bm|16|polygodial3 apinen1 cadinen1|Aus den Bergwäldern von New South Wales.
horopito|Horopito|Pseudowintera colorata|Winteragewächse|blatt|#B1583D|AU|bm|13|polygodial3 eugenol1 germacren1|Neuseelands Pfefferbaum. Die Māori nutzten ihn als Heilpflanze.
wasserpfeffer|Wasserpfeffer (Tade)|Persicaria hydropiper|Knöterichgewächse|blatt|#8C3350|JP CN|kg|8|polygodial3 hexenol1|Rote Keimlinge liegen in Japan neben dem Sashimi. Wächst auch wild an Europas Bächen.
winterrinde|Winterrinde (Canelo)|Drimys winteri|Winteragewächse|rinde|#8A5A3A|SD|Bt|12|polygodial2 caryophyllen1 bpinen1|Heiliger Baum der Mapuche. Seefahrer kauten die Rinde gegen Skorbut.
moenchspfeffer|Mönchspfeffer|Vitex agnus-castus|Lippenblütler|beere|#5A4C40|MM MA TR|bm|6|cineol2 sabinen2 caryophyllen1 bisabolen1|In Klöstern Pfefferersatz, in Marokko Teil von Ras el-Hanout.|Wirkt auf den Hormonhaushalt.

# Chili und Paprika
paprika_edelsuess|Paprika edelsüß|Capsicum annuum|Nachtschattengewächse|pulver|#C43A1C|KA HH|sg|3|ibmp2 ionon1 furaneol1|Ungarns Nationalgewürz. In heißem Fett kurz anschwitzen, sonst wird es bitter.
pimenton|Geräucherter Paprika (Pimentón)|Capsicum annuum|Nachtschattengewächse|pulver|#A32A17|MM|sm|6|guajacol3 syringol2 ibmp1 furaneol1|In der Vera in Spanien zwei Wochen über Eichenrauch getrocknet.
espelette|Piment d’Espelette|Capsicum annuum ‘Gorria’|Nachtschattengewächse|pulver|#C64B22|MM|sm|10|capsaicin1 furaneol2 ibmp1|Baskischer Chili mit geschützter Herkunft, der oft den Pfeffer ersetzt.
cayenne|Cayennepfeffer|Capsicum annuum|Nachtschattengewächse|pulver|#C52F17|SD US|st|3|capsaicin3 ibmp1|Benannt nach der Hauptstadt von Französisch-Guayana.
jalapeno|Jalapeño|Capsicum annuum|Nachtschattengewächse|schote|#4C7A2D|MX US|st|3|ibmp3 capsaicin2 hexenol1|Grün geerntet. Benannt nach der Stadt Xalapa.
chipotle|Chipotle|Capsicum annuum|Nachtschattengewächse|schote|#5A2A1B|MX|st|6|guajacol2 syringol2 capsaicin2 furaneol1|Reife Jalapeño, über Pekan- oder Mesquiteholz geräuchert.
ancho|Ancho (Poblano)|Capsicum annuum|Nachtschattengewächse|schote|#4A1D18|MX|st|5|capsaicin1 furaneol2 methylbutanal2|Getrocknete Poblano. Schmeckt nach Pflaume und Kakao, Basis jeder Mole.
guajillo|Guajillo|Capsicum annuum|Nachtschattengewächse|schote|#8B2318|MX|st|5|capsaicin1 furaneol1 ionon1 gerbstoff1|Teeartig-fruchtig, mit glatter roter Haut.
pasilla|Pasilla|Capsicum annuum|Nachtschattengewächse|schote|#2F1A16|MX|st|5|capsaicin1 methylbutanal2 pyrazin1|Die kleine Rosine: dunkel, mit Lakritz- und Kakaonoten.
arbol|Chile de árbol|Capsicum annuum|Nachtschattengewächse|schote|#C2321E|MX|st|4|capsaicin3 pyrazin1|Baumchili mit nussiger Schärfe für Salsa macha.
chiltepin|Chiltepín|Capsicum annuum var. glabriusculum|Nachtschattengewächse|beere|#B02A1B|MX US|bt|14|capsaicin3 guajacol1|Die wilde Urform vieler Chilis, kaum größer als eine Erbse.
habanero|Habanero|Capsicum chinense|Nachtschattengewächse|schote|#EE7A1A|MX KB|st|5|capsaicin3 furaneol1 ionon1 octylacetat2|Aprikosenduft und Feuer. Die Fruchtester trägt nur diese Chiliart so deutlich.
scotch_bonnet|Scotch Bonnet|Capsicum chinense|Nachtschattengewächse|schote|#F0A81E|KB WA|st|6|capsaicin3 octylacetat2 furaneol1|Sieht aus wie eine Schottenmütze. Ohne sie kein Jerk.
carolina_reaper|Carolina Reaper|Capsicum chinense|Nachtschattengewächse|schote|#B7151C|US|sg|14|capsaicin3 octylacetat1|Mit durchschnittlich 1,6 Millionen Scoville lange die schärfste Chili der Welt.|Nur mit Handschuhen verarbeiten.
bhut_jolokia|Bhut Jolokia|Capsicum chinense × frutescens|Nachtschattengewächse|schote|#C5321A|NI|sm|12|capsaicin3 octylacetat1 guajacol1|Die Geisterchili aus Assam. War die erste mit über einer Million Scoville.
kashmiri_chili|Kaschmir-Chili|Capsicum annuum|Nachtschattengewächse|schote|#A81C1C|NI|sm|5|capsaicin1 ibmp1 ionon2|Wird wegen ihrer Farbe geschätzt, nicht wegen der Schärfe.
vogelaugenchili|Vogelaugenchili|Capsicum annuum|Nachtschattengewächse|schote|#D22A1C|TH ID|st|3|capsaicin3 ibmp1 hexenol1|Klein, schlank und gnadenlos. Vögel spüren Capsaicin nicht und verbreiten die Samen.
piri_piri|Piri-Piri|Capsicum frutescens|Nachtschattengewächse|schote|#CE3A1C|SA ZA WA|sm|5|capsaicin3 zitronensaeure1|Afrikanische Teufelschili, die mit den Portugiesen nach Mosambik kam.
aji_amarillo|Ají Amarillo|Capsicum baccatum|Nachtschattengewächse|schote|#F29A1C|SD|st|6|capsaicin2 octylacetat1 ionon2|Perus gelbe Chili. Schmeckt nach Maracuja und Rosinen.
aji_panca|Ají Panca|Capsicum chinense|Nachtschattengewächse|schote|#5E1F22|SD|st|6|capsaicin1 guajacol1 furaneol2|Mild, dunkel und beerig. Würzt Anticuchos.
rocoto|Rocoto|Capsicum pubescens|Nachtschattengewächse|schote|#D43A1F|SD|st|6|capsaicin3 ibmp2|Schwarze Samen, behaarte Blätter und verträgt die Kälte der Anden.
tabasco_chili|Tabasco-Chili|Capsicum frutescens|Nachtschattengewächse|schote|#E2502A|US MX|sg|5|capsaicin3 methylbutanal1 ibmp1|Reift als Maische drei Jahre im Eichenfass, bevor sie zur Sauce wird.
malagueta|Malagueta|Capsicum frutescens|Nachtschattengewächse|schote|#CF2B22|SD|st|5|capsaicin3 hexenol1|Brasiliens Alltagschili, meist in Cachaça oder Öl eingelegt.
pul_biber|Pul Biber (Aleppo-Chili)|Capsicum annuum|Nachtschattengewächse|pulver|#B5331E|TR|sm|5|capsaicin1 furaneol1 ibmp1 nacl1|Geölte, leicht gesalzene Flocken mit Tomaten- und Rosinennote.
urfa_biber|Urfa Biber (Isot)|Capsicum annuum|Nachtschattengewächse|pulver|#3B1720|TR|sm|8|capsaicin1 methylbutanal2 guajacol1 nacl1|Tagsüber gesonnt, nachts eingewickelt. Das Schwitzen macht sie fast schwarz.
gochugaru|Gochugaru|Capsicum annuum|Nachtschattengewächse|pulver|#D13A1E|JP|sg|5|capsaicin1 furaneol2 ibmp1|Koreas sonnengetrocknete Flocken, unverzichtbar für Kimchi.
himmelschili|Himmelwärts-Chili|Capsicum annuum (Chaotian jiao)|Nachtschattengewächse|schote|#B3201C|CN|sg|4|capsaicin2 pyrazin2|Die Schoten wachsen nach oben. Wird im Wok fast schwarz geröstet.

# Süß-warme Gewürze
ceylon_zimt|Ceylon-Zimt|Cinnamomum verum|Lorbeergewächse|rinde|#B8763E|SI MG ZA|Bt|9|zimtaldehyd3 eugenol2 linalool1 caryophyllen1 zimtacetat1|Hauchdünne Rinde, von Hand gerollt. Enthält kaum Cumarin.
cassia|Cassia-Zimt|Cinnamomum cassia|Lorbeergewächse|rinde|#8F4A26|CN|Bg|4|zimtaldehyd3 cumarin2 zimtacetat1|Dicke, kräftige Rinde und der übliche Zimt im Supermarkt.|Enthält viel Cumarin, täglich nur in Maßen.
saigon_zimt|Saigon-Zimt|Cinnamomum loureiroi|Lorbeergewächse|rinde|#7C3B1F|TH|Bt|8|zimtaldehyd3 cumarin1 zimtacetat2|Mit bis zu sechs Prozent ätherischem Öl der kräftigste Zimt.|Enthält viel Cumarin, täglich nur in Maßen.
korintje_zimt|Indonesischer Zimt (Korintje)|Cinnamomum burmannii|Lorbeergewächse|rinde|#93522C|ID|Bt|5|zimtaldehyd3 cumarin2 cadinen1|Der häufigste Zimt in amerikanischen Cinnamon Rolls.|Enthält viel Cumarin, täglich nur in Maßen.
zimtbluete|Zimtblüte|Cinnamomum cassia|Lorbeergewächse|bluete|#6B4329|CN|Bg|11|zimtaldehyd3 cumarin1 linalool1|Unreife Früchte, die wie kleine Nelken aussehen. Im Mittelalter beliebter als die Rinde.
weisser_zimt|Weißer Zimt (Canella)|Canella winterana|Canellagewächse|rinde|#D8C2A0|KB|Bt|10|eugenol2 cineol2 caryophyllen1 myrcen1|Kolumbus hielt ihn für echten Zimt. Er ist nicht einmal verwandt.
kulilawan|Kulilawan-Rinde|Cinnamomum culitlawan|Lorbeergewächse|rinde|#7E4F33|ID|Bt|12|eugenol3 safrol1 meugenol1|Der Nelkenzimt der Molukken: Rinde vom Zimtbaum, Duft von der Nelke.
ishpingo|Ishpingo|Ocotea quixos|Lorbeergewächse|bluete|#5B3A28|SD|Bt|14|zimtaldehyd2 mcinnamat2 zimtacetat2 caryophyllen1|Ecuadors Amazonas-Zimt. Gewürzt wird mit den Blütenkelchen, etwa in Colada morada.
gewuerznelke|Gewürznelke|Syzygium aromaticum|Myrtengewächse|bluete|#54301F|ID ZA MG|Bt|9|eugenol3 eugenylacetat2 caryophyllen2|Getrocknete Blütenknospen. Bis 1770 wuchs der Baum fast nur auf den Molukken.
piment|Piment|Pimenta dioica|Myrtengewächse|beere|#5D3A27|KB MX|Bt|6|eugenol3 meugenol2 caryophyllen1 cineol1|Riecht nach Nelke, Zimt und Muskat zugleich und heißt deshalb auf Englisch allspice.
pimentblatt|Westindischer Lorbeer|Pimenta racemosa|Myrtengewächse|blatt|#61753F|KB|Bt|6|eugenol3 myrcen2 chavicol2|Das Bay-Blatt der Karibik und Duftgeber des Bay Rum.
muskatnuss|Muskatnuss|Myristica fragrans|Muskatnussgewächse|nuss|#8E6A4A|ID KB ZA|Bt|8|myristicin3 sabinen2 apinen1 terpinen4ol1 elemicin1 safrol1|Um die Banda-Inseln führten Niederländer und Engländer Krieg. 1667 tauschten sie Run gegen Manhattan.|In großen Mengen giftig.
macis|Macis (Muskatblüte)|Myristica fragrans|Muskatnussgewächse|bluete|#D9822B|ID KB|Bt|14|sabinen3 myristicin2 elemicin1 terpinen4ol1|Kein Blütenteil, sondern der rote Samenmantel der Muskatnuss.
kalebassenmuskat|Kalebassenmuskat (Ehuru)|Monodora myristica|Annonengewächse|nuss|#6E4B34|WA|Bt|10|phellandren3 cymen2 linalool1|Westafrikas Muskat. Wird vor dem Reiben geröstet.
kardamom|Grüner Kardamom|Elettaria cardamomum|Ingwergewächse|schote|#8FA863|SI NO AR MX ZA|bt|16|terpineol3 cineol3 linalool1 linalylacetat1|Nach Safran und Vanille das drittteuerste Gewürz. Skandinavien backt damit.
schwarzer_kardamom|Schwarzer Kardamom|Amomum subulatum|Ingwergewächse|schote|#4B3428|NI|wm|9|cineol3 guajacol2 terpineol1|Über offenem Feuer getrocknet, deshalb rauchig. Nie ein Ersatz für den grünen.
korarima|Korarima|Aframomum corrorima|Ingwergewächse|samen|#8D5A34|ET|bt|11|cineol3 nerolidol2 sabinen1|Äthiopischer Kardamom, unentbehrlich in Berbere und Kaffee.
cao_guo|Cao Guo|Lanxangia tsaoko|Ingwergewächse|schote|#5E3728|CN TH|wg|9|cineol3 citral1 decenal2 guajacol1|Chinas großer Rauchkardamom für Schmorbrühen und Pho.
kravanh|Siam-Kardamom (Bai Dou Kou)|Wurfbainia vera|Ingwergewächse|schote|#E3D9C4|TH CN|bt|12|cineol3 bpinen2 terpineol1|Runde weiße Kapseln aus dem Kardamomgebirge in Kambodscha.
sha_ren|Sha Ren|Wurfbainia villosa|Ingwergewächse|schote|#7B4632|CN TH|wt|10|bornylacetat3 campher2 borneol1|Riecht nach Nadelwald. Würzt südchinesisches Schmorfleisch.
longoza|Longoza (Madagaskar-Kardamom)|Aframomum angustifolium|Ingwergewächse|samen|#4A2F26|MG ZA|bt|12|cineol2 bpinen2 caryophyllen1|Schwarze Samen in roten Früchten, die auch Lemuren gern fressen.
sternanis|Sternanis|Illicium verum|Sternanisgewächse|frucht|#7A3F22|CN TH JP|Bt|6|anethol3 estragol1 limonen1 linalool1|Aus ihm stammt die Shikimisäure für Grippemittel. Verwandt mit Anis ist er nicht.|Nicht mit dem giftigen Japanischen Sternanis verwechseln.
anis|Anis|Pimpinella anisum|Doldenblütler|samen|#A08C5B|TR MM MA|sm|4|anethol3 anisaldehyd1 estragol1|Steckt in Ouzo, Raki und Pastis. Mit Wasser fällt das Anethol aus und trübt sie milchig.
fenchelsamen|Fenchelsamen|Foeniculum vulgare|Doldenblütler|samen|#9BA35B|MM NI CN SA|sm|3|anethol3 fenchon2 estragol1 limonen1|Fenchon macht den Unterschied zu Anis: kühler und leicht bitter.
fenchelpollen|Fenchelpollen|Foeniculum vulgare|Doldenblütler|pulver|#D6B23A|MM|sm|28|anethol2 fenchon1 limonen2 anisaldehyd1|Toskanische Handarbeit und eines der teuersten Kräutergewürze.
suessholz|Süßholz|Glycyrrhiza glabra|Hülsenfrüchtler|wurzel|#C29A3E|TR MM CN IR|wm|5|glycyrrhizin3 anethol1 guajacol1|Die Lakritzwurzel. Glycyrrhizin ist rund 50-mal süßer als Zucker.|Große Mengen erhöhen den Blutdruck.
vanille|Vanille|Vanilla planifolia|Orchideen|schote|#2B1A14|MX MG SD ZA|bt|38|vanillin3 anisaldehyd1 piperonal1 guajacol1|Jede Blüte wird von Hand bestäubt. Die Technik fand 1841 der zwölfjährige versklavte Edmond Albius auf La Réunion.
tahiti_vanille|Tahiti-Vanille|Vanilla × tahitensis|Orchideen|schote|#33201A|AU|bt|45|anisaldehyd3 vanillin2 piperonal2|Blumiger und anisartiger als Bourbon-Vanille, mit weniger Vanillin.
leptotes|Leptotes-Orchidee|Leptotes bicolor|Orchideen|schote|#4A3325|SD|bt|26|vanillin2 cumarin1 linalool1|Winzige Orchidee aus Brasilien und Paraguay, deren Kapseln Milch und Eis aromatisieren.
tonkabohne|Tonkabohne|Dipteryx odorata|Hülsenfrüchtler|nuss|#2A1C18|SD KB|Bt|12|cumarin3 vanillin1 benzaldehyd1|Vanille, Marzipan und Heu. Wird sparsam gerieben.|Sehr viel Cumarin, eine halbe Bohne reicht für vier Portionen.
amburana|Amburana|Amburana cearensis|Hülsenfrüchtler|samen|#5B3423|SD|Bt|11|cumarin2 vanillin2 zimtaldehyd1|Aus dem Holz werden in Brasilien Cachaça-Fässer gebaut.|Enthält Cumarin.
waldmeister|Waldmeister|Galium odoratum|Rötegewächse|blatt|#5C8A48|HH NO|kg|4|cumarin3 linalool1|Duftet erst beim Welken, weil dann Cumarin frei wird. Seele der Maibowle.|Höchstens drei Gramm frisches Kraut je Liter.
steinklee|Steinklee|Melilotus officinalis|Hülsenfrüchtler|blatt|#C9B33E|HH KA|kg|3|cumarin3 hexenol1|Würzt Käse, Tabak und Wodka.|Verschimmelter Steinklee hemmt die Blutgerinnung.
mariengras|Mariengras (Büffelgras)|Hierochloe odorata|Süßgräser|blatt|#9BA85A|KA NO US|kg|6|cumarin3 vanillin1|Ein Halm steckt in jeder Flasche Żubrówka.|Enthält Cumarin.
feigenblatt|Feigenblatt|Ficus carica|Maulbeergewächse|blatt|#5E7F3C|MM TR|Bm|4|cumarin2 hexenol2 massoia1|Schmeckt nach Kokos und Heu. Umhüllt Käse und Fisch.
sakura|Salzkirschblüte (Sakurazuke)|Prunus serrulata|Rosengewächse|bluete|#E9A9BC|JP|Bg|13|cumarin2 benzaldehyd2 nacl2|Kirschblüten in Salz und Pflaumenessig. Cumarin entsteht erst beim Einlegen.
mahleb|Mahleb|Prunus mahaleb|Rosengewächse|samen|#C99B6B|TR|Bm|10|benzaldehyd2 cumarin3 hexanal1|Kerne der Steinweichsel. Würzt griechisches Osterbrot.
benzoe|Benzoeharz|Styrax benzoin|Storaxgewächse|harz|#C28A55|ID TH|Bt|13|vanillin3 mcinnamat1 benzaldehyd1|Balsamharz, das Süßwaren glasiert und Räucherwerk süßt.
massoirinde|Massoirinde|Cryptocarya massoia|Lorbeergewächse|rinde|#A06A45|ID|Bt|14|massoia3 benzaldehyd1|Rinde aus Neuguinea, die nach Kokos riecht, ohne eine Kokosnuss gesehen zu haben.
nelkenwurz|Nelkenwurz|Geum urbanum|Rosengewächse|wurzel|#7A4D39|HH NO|wg|4|eugenol3 gerbstoff1|Heimische Wurzel mit echtem Eugenol. Im Mittelalter die Nelke der armen Leute.
muskatellersalbei|Muskatellersalbei|Salvia sclarea|Lippenblütler|blatt|#A992B8|MM HH TR|km|5|linalylacetat3 linalool2 germacren1|Winzer täuschten damit einst Muskatellerwein vor.

# Erdig-warme Samen und Wurzeln
kreuzkuemmel|Kreuzkümmel|Cuminum cyminum|Doldenblütler|samen|#9C7C48|TR MA NI MX AR|sm|3|cuminal3 gterpinen2 bpinen1|Nach Pfeffer eines der meistgenutzten Gewürze der Welt. Mit Kümmel nur entfernt verwandt.
schwarzer_kreuzkuemmel|Kala Jeera|Elwendia persica|Doldenblütler|samen|#3C2E22|IR NI|sm|12|cuminal2 gterpinen2 limonen1|Feine dunkle Samen aus Kaschmir und Persien, erdiger als Kreuzkümmel.
koriandersamen|Koriandersamen|Coriandrum sativum|Doldenblütler|samen|#C6A56A|MA TR NI IR AR SA|sm|3|linalool3 gterpinen1 campher1 apinen1|Bis zu 80 Prozent Linalool. Derselbe Duftstoff prägt Lavendel.
korianderblatt|Korianderblatt|Coriandrum sativum|Doldenblütler|blatt|#4F9A3A|CN TH NI MX|kg|3|decenal3 decanal2 hexenol1|Wer eine Variante des Geruchsrezeptors OR6A2 trägt, schmeckt Seife.
korianderwurzel|Korianderwurzel|Coriandrum sativum|Doldenblütler|wurzel|#D8CBA6|TH|wg|4|dodecenal2 decenal1 linalool1|Wird in Thailand mit Knoblauch und Pfeffer zur Grundpaste gemörsert.
kuemmel|Kümmel|Carum carvi|Doldenblütler|samen|#7A5A38|HH NO MA|sg|3|scarvon3 limonen2|Ältestes Gewürz Europas. Funde in Pfahlbauten sind rund 5000 Jahre alt.
ajowan|Ajowan|Trachyspermum ammi|Doldenblütler|samen|#A48A55|NI ET IR|sm|4|thymol3 gterpinen2 cymen2|Sieht aus wie Kümmel und riecht nach Thymian: derselbe Wirkstoff.
radhuni|Radhuni (Wilder Sellerie)|Trachyspermum roxburghianum|Doldenblütler|samen|#8A7B4C|NI|sm|7|limonen2 sabinen2 ligustilid2|Bengalens Geheimnis. Teil des echten Panch Phoron.
schwarzkuemmel|Schwarzkümmel|Nigella sativa|Hahnenfußgewächse|samen|#1F1C1E|TR ET NI AR|sm|4|thymochinon3 cymen2 thymol1|Lag im Grab des Tutanchamun. Heute auf jedem Fladenbrot.
bockshornklee|Bockshornkleesamen|Trigonella foenum-graecum|Hülsenfrüchtler|samen|#C49A3A|IR NI ET MA AR|sm|3|sotolon3 bitter1 pyrazin1|Sotolon riecht konzentriert nach Curry und verdünnt nach Ahornsirup.
bockshornkleeblatt|Bockshornkleeblätter (Kasuri Methi)|Trigonella foenum-graecum|Hülsenfrüchtler|blatt|#7E8F45|NI IR|km|5|sotolon2 ionon1 hexenol1 bitter1|Aus Kasur in Pakistan. Macht Butter Chicken komplett.
schabzigerklee|Schabzigerklee|Trigonella caerulea|Hülsenfrüchtler|blatt|#8C9A5A|KA HH|kg|4|sotolon2 furaneol1 hexenol1|In Georgien Utskho Suneli, in der Schweiz im Schabziger, in Südtirol im Schüttelbrot.
kurkuma|Kurkuma|Curcuma longa|Ingwergewächse|wurzel|#E09A12|SI NI ID ZA SA|wt|4|turmeron3 zingiberen2 curcumen1|Curcumin färbt, Turmeron duftet. Färbte früher auch Mönchsroben.
temulawak|Temulawak (Javanische Gelbwurz)|Curcuma zanthorrhiza|Ingwergewächse|wurzel|#D27C1C|ID|wt|6|xanthorrhizol3 curcumen2 campher1|Grundlage vieler Jamu-Getränke.
zitwer|Zitwerwurzel (Zedoarwurzel)|Curcuma zedoaria|Ingwergewächse|wurzel|#E3C98F|SI NI ID|wt|7|curzerenon3 cineol2 campher1|Im Mittelalter in Europa sehr begehrt, dann vom Ingwer verdrängt.
mangoingwer|Mangoingwer|Curcuma amada|Ingwergewächse|wurzel|#E8D6A2|NI SI|wt|6|myrcen3 ocimen2 curcumen1|Sieht aus wie Ingwer, schmeckt nach grüner Mango.
ingwer|Frischer Ingwer|Zingiber officinale|Ingwergewächse|wurzel|#D8B06A|CN SI KB ZA|wt|3|gingerol3 zingiberen2 citral2 cineol1|Kommt wild nicht mehr vor, sondern nur noch in Kultur.
ingwerpulver|Getrockneter Ingwer|Zingiber officinale|Ingwergewächse|pulver|#CDA35B|NI WA CN SA|wt|4|shogaol3 zingiberen3 curcumen1|Beim Trocknen wird aus Gingerol das doppelt so scharfe Shogaol.
galgant|Großer Galgant|Alpinia galanga|Ingwergewächse|wurzel|#D9A98C|TH ID|wt|5|galangal3 cineol2 apinen1|Schärfer und medizinischer als Ingwer. Ohne ihn kein Tom Kha.
kleiner_galgant|Kleiner Galgant|Alpinia officinarum|Ingwergewächse|wurzel|#A35A3A|CN|wt|7|cineol3 galangal1 bisabolen1 eugenol1|Hildegard von Bingen verschrieb ihn als Herzgewürz.
gewuerzlilie|Gewürzlilie (Kencur)|Kaempferia galanga|Ingwergewächse|wurzel|#C9A98A|ID CN TH|wt|7|epmc3 borneol1 caren1|Auch Sandingwer genannt. Prägt balinesisches Bumbu.
fingerwurz|Fingerwurz (Krachai)|Boesenbergia rotunda|Ingwergewächse|wurzel|#D8A84E|TH ID|wt|6|campher2 ocimen2 geraniol2 mcinnamat1|Fingerförmige Wurzeln, die Fischcurrys den Fischgeruch nehmen.
fackelingwer|Fackelingwer-Blüte (Kecombrang)|Etlingera elatior|Ingwergewächse|bluete|#E0607E|ID TH|wt|9|dodecenal2 decanal2 apinen1|Rosa Knospen für Laksa und Sambal: blumig, säuerlich, korianderartig.
myoga|Myoga|Zingiber mioga|Ingwergewächse|bluete|#C77A8B|JP|wg|11|bpinen2 ibmp1 polygodial1|Japanischer Ingwer, von dem man nur die Blütenknospen isst.
asant|Asant (Hing)|Ferula assa-foetida|Doldenblütler|harz|#C08A3E|IR NI|wm|13|asantsulfid3 dads2 dmts1|Der Teufelsdreck stinkt roh und schmeckt gebraten nach Zwiebel. Ersatz für das ausgestorbene Silphion.
zypergras|Zypergraswurzel (Nagarmotha)|Cyperus rotundus|Sauergräser|wurzel|#4E372B|NI MA|wm|6|rotundon3 caryoxid2 bpinen1|Nach ihr ist Rotundon benannt. In Ras el-Hanout heißt sie Tara, die Verwandte C. articulatus würzt in Westafrika.
steinblume|Steinblume (Dagad Phool)|Parmotrema perlatum|Schüsselflechten|pilz|#8F958C|NI SI|-|9|evernyl3 geosmin1|Eine Flechte. Entfaltet ihren Rauch- und Waldduft erst in heißem Öl.
nagkesar|Nagkesar|Mesua ferrea|Calophyllaceae|bluete|#8E5B33|SI NI|Bt|12|caryophyllen2 germacren2 humulen1|Knospen des Eisenholzbaums, Nationalbaum Sri Lankas. Teil von Goda Masala.
marathi_moggu|Kapokknospe (Marathi Moggu)|Bombax ceiba|Malvengewächse|bluete|#5F4330|SI|Bt|9|caryophyllen1 pyrazin1 gerbstoff2|Sieht aus wie eine große Nelke und wird erst beim Rösten aromatisch.
narde|Indische Narde|Nardostachys jatamansi|Geißblattgewächse|wurzel|#5A4032|NI|wm|22|valeranon3 patchoulol2 isovalerian1|Kostbares Öl der Bibel und beliebt in der römischen Küche.|Wild stark bedroht, Handel nach CITES geregelt.
kostus|Kostuswurzel|Dolomiaea costus|Korbblütler|wurzel|#7E6246|NI|wm|18|costus3 caryophyllen1|Römisches Luxusgewürz aus Kaschmir.|Wild streng geschützt nach CITES Anhang I.
vetiver|Vetiver (Khus)|Chrysopogon zizanioides|Süßgräser|wurzel|#8A6A3C|NI SI|wt|9|vetivon3 geosmin1|Wurzeln für grünen Khus-Sirup, die gegen Sommerhitze kühlen sollen.
sandelholz|Sandelholz|Santalum album|Sandelholzgewächse|rinde|#B98153|SI AU|Bt|32|santalol3 cadinen1|Fein gerieben in Thandai und Süßspeisen Südindiens.|Wild gefährdet.
kalmus|Kalmus|Acorus calamus|Kalmusgewächse|wurzel|#C7A98A|NI HH US|wg|5|asaron3 campher1 bitter1|Der Deutsche Ingwer wurde kandiert genascht.|β-Asaron steht im Verdacht, krebserregend zu sein.
engelwurz|Engelwurz|Angelica archangelica|Doldenblütler|wurzel|#B49A6E|NO HH|wg|6|phellandren3 apinen2 caren2 bitter1|Kandierte Stiele in der Torte, Wurzeln im Kräuterlikör. Den Wikingern war sie Zahlungsmittel.
meisterwurz|Meisterwurz|Imperatoria ostruthium|Doldenblütler|wurzel|#9A8358|HH|wg|8|sabinen3 terpinen4ol2 caryophyllen1|Alpine Wurzel für Käse, Kräutersalz und Schnaps.
baerwurz|Bärwurz|Meum athamanticum|Doldenblütler|wurzel|#6F5A40|HH|wg|7|ligustilid3 butylphthalid2 ocimen1|Aus Schwarzwald und Bayerischem Wald. Schmeckt nach Liebstöckel und Dill.
enzian|Enzianwurzel|Gentiana lutea|Enziangewächse|wurzel|#C49A56|HH MM|wg|11|amarogentin3 geosmin1|Noch in einer Verdünnung von 1 zu 58 Millionen schmeckbar bitter.|Wild geschützt.
baldrian|Baldrianwurzel|Valeriana officinalis|Geißblattgewächse|wurzel|#8B7250|HH NO|wg|4|isovalerian3 bornylacetat2 valeranon1|Im Mittelalter Würze für Suppen, heute Schlafmittel. Katzen lieben ihn.
speik|Echter Speik|Valeriana celtica|Geißblattgewächse|wurzel|#A78F5E|HH|wg|15|patchoulol3 isovalerian1 bornylacetat1|Keltische Narde aus den Nockbergen. Wurde über Venedig bis in den Orient verkauft.|Geschützt, Ernte nur mit Sonderrecht.
iriswurzel|Iriswurzel (Veilchenwurzel)|Iris germanica|Schwertliliengewächse|wurzel|#DCCFBB|MM MA|wm|26|iron3 geranylacetat1|Muss drei Jahre lagern, bis der Veilchenduft entsteht. Botanical in Gin und Ras el-Hanout.
bertram|Bertramwurzel|Anacyclus pyrethrum|Korbblütler|wurzel|#7C6A52|MA|wm|10|pellitorin3 bitter1|Prickelt auf der Zunge. Hildegard von Bingen empfahl ihn fast zu jeder Speise.
dang_gui|Dang Gui|Angelica sinensis|Doldenblütler|wurzel|#B79A72|CN|wg|11|ligustilid3 butylphthalid2 ocimen1|Kraftwurzel für Hühnersuppen und Schmortöpfe.
bai_zhi|Bai Zhi|Angelica dahurica|Doldenblütler|wurzel|#E2D6BE|CN|wg|7|apinen2 caren1 cadinen1 bitter1|Weiße Engelwurz, die in Schmorbrühen Fleischgeruch dämpft.
ginseng|Ginseng|Panax ginseng|Araliengewächse|wurzel|#D2B07C|JP CN|wg|30|ibmp1 geosmin1 bitter2|Koreas Samgyetang braucht eine ganze Wurzel pro Huhn.
sarsaparille|Sarsaparille|Smilax ornata|Stechwindengewächse|wurzel|#74492F|MX KB|bt|8|anisaldehyd2 vanillin1 bitter2|Gab dem Getränk der Wildwestsaloons seinen Namen.
sassafraswurzel|Sassafras-Wurzelrinde|Sassafras albidum|Lorbeergewächse|rinde|#96502F|US|Bg|9|safrol3 campher1 meugenol1|Ursprüngliches Aroma des Root Beer.|Safrol ist krebserregend und als Lebensmittelzusatz in den USA seit 1960 verboten.
moschuskoerner|Moschuskörner (Ambrette)|Abelmoschus moschatus|Malvengewächse|samen|#6C5444|NI KB|st|17|ambrettolid3 nerolidol1|Pflanzlicher Moschus. Aromatisiert Kaffee und Liköre.

# Senf, Kresse, Lauch
weisser_senf|Weißer Senf|Sinapis alba|Kreuzblütler|samen|#E2C36C|MM HH US|sg|2|hbitc3 pyrazin1|Milde Körner. Ihre Schärfe bleibt auf der Zunge und steigt nicht in die Nase.
brauner_senf|Brauner Senf|Brassica juncea|Kreuzblütler|samen|#7A4526|NI JP HH|sg|2|aitc3 butenylitc2|Grundlage von Dijonsenf. In Indien springt er im heißen Öl.
schwarzer_senf|Schwarzer Senf|Rhamphospermum nigrum|Kreuzblütler|samen|#33241F|TR MM NI ET|sm|3|aitc3 pyrazin1|Schärfster Senf. Die Schoten platzen, deshalb erntet man ihn von Hand.
jakhya|Jakhya|Cleome viscosa|Cleomaceae|samen|#4A3327|NI|sm|6|mitc2 pyrazin2|Knuspersamen aus dem Garhwal-Himalaya, in Fett geröstet.
meerrettich|Meerrettich|Armoracia rusticana|Kreuzblütler|wurzel|#EDE6D2|KA HH US|wg|3|aitc3 phenethylitc2|In Österreich heißt er Kren. Ungerieben riecht er nach nichts.
wasabi|Wasabi|Eutrema japonicum|Kreuzblütler|wurzel|#8DB255|JP|wg|34|aitc3 msitc3 butylitc1|Wächst in kaltem Fließwasser. Gerieben verliert er nach 15 Minuten sein Aroma.
loeffelkraut|Löffelkraut|Cochlearia officinalis|Kreuzblütler|blatt|#5E8F46|NO HH|kg|4|butylitc3 nacl1|Vitamin C der Seefahrer gegen Skorbut.
brunnenkresse|Brunnenkresse|Nasturtium officinale|Kreuzblütler|blatt|#3F7D35|HH MM|kg|3|phenethylitc3 hexenol1|Seit Jahrhunderten in den Quellen von Erfurt angebaut.
gartenkresse|Gartenkresse|Lepidium sativum|Kreuzblütler|blatt|#6BA544|IR ET HH|kg|2|benzylitc3 hexenol1|Keimt auf der Fensterbank in einer Woche.
kapuzinerkresse|Kapuzinerkresse|Tropaeolum majus|Kapuzinerkressengewächse|bluete|#F0761E|SD HH SA|sg|4|benzylitc3 ionon1|Blüte, Blatt und Knospe sind essbar. Die Knospen ersetzen Kapern.
rucola|Rucola|Eruca vesicaria|Kreuzblütler|blatt|#4F8537|MM TR|km|2|erucin3 hexenol1|Galt im alten Rom als Aphrodisiakum und durfte in Klostergärten nicht wachsen.
kapern|Kapern|Capparis spinosa|Kaperngewächse|bluete|#5F6E3A|MM TR MA|bm|7|mitc3 nacl2 aepfelsaeure1|Blütenknospen in Salz. Die kleinsten sind die feinsten.
knoblauchsrauke|Knoblauchsrauke|Alliaria petiolata|Kreuzblütler|blatt|#6E9A4A|HH KA|kg|2|aitc2 dads2 hexenol1|Schon vor 6000 Jahren würzten Ostseebewohner damit ihren Fisch.
knoblauch|Knoblauch|Allium sativum|Amaryllisgewächse|zwiebel|#EDE4D8|IR CN MM SA|wg|2|allicin3 dads3 dmts1|Allicin entsteht erst beim Zerdrücken. Kurz ruhen lassen, dann bleibt mehr davon übrig.
schwarzer_knoblauch|Schwarzer Knoblauch|Allium sativum|Amaryllisgewächse|zwiebel|#241A1A|JP|-|14|furaneol2 methylbutanal2 glutamat2 dads1|Wochenlang bei 60 bis 80 Grad gereift. Schmeckt nach Balsamico und Pflaume.
zwiebel|Speisezwiebel|Allium cepa|Amaryllisgewächse|zwiebel|#C98B4A|IR HH NI|wg|1|propanthial3 dpds3|Der Tränenfaktor wird von einem eigenen Enzym gebildet.
schalotte|Schalotte|Allium cepa var. aggregatum|Amaryllisgewächse|zwiebel|#B76A6A|TR MM TH ID|wg|2|dpds2 propanthial1 furaneol1|Feiner und süßer. Frittiert ist sie Südostasiens Topping Nummer eins.
musir|Musir (Persische Schalotte)|Allium stipitatum|Amaryllisgewächse|zwiebel|#C9A9A0|IR|wm|8|dmts2 dpds2 dads1|Aus dem Zagrosgebirge, getrocknet und in Joghurt eingelegt.
schnittlauch|Schnittlauch|Allium schoenoprasum|Amaryllisgewächse|blatt|#4B8F38|HH NO|kg|2|dpds3 hexenol2|Das einzige Lauchgewürz, das in Europa, Asien und Nordamerika wild wächst.
schnittknoblauch|Schnittknoblauch|Allium tuberosum|Amaryllisgewächse|blatt|#3F8440|CN JP|kg|2|dads2 dmts2 hexenol1|Nira oder Jiu Cai. Klassische Füllung für Teigtaschen.
baerlauch|Bärlauch|Allium ursinum|Amaryllisgewächse|blatt|#3E8B3A|HH KA|kg|3|allicin2 dads2 dmts1 hexenol1|Teppiche im Auwald im März.|Nicht mit Maiglöckchen oder Herbstzeitlose verwechseln.
ramps|Ramps (Wilder Lauch)|Allium tricoccum|Amaryllisgewächse|blatt|#5B9443|US|kg|7|dads2 dpds2 dmts1|Ein Frühlingskult in den Appalachen.
jimbu|Jimbu|Allium hypsistum|Amaryllisgewächse|blatt|#7D6A4A|NI|km|12|dpds2 dads2 pyrazin1|Getrocknetes Himalaya-Lauchkraut aus Mustang, in Ghee geröstet zu Dal.
knoblauchbaum|Knoblauchbaum (Rondelles)|Afrostyrax lepidophyllus|Huaceae|nuss|#6A4632|WA|Bt|10|dithiapentan2 dmts3|Rinde und Samen riechen stark nach Knoblauch. Aus den Wäldern Kameruns.
zimmerknoblauch|Kap-Knoblauch|Tulbaghia violacea|Amaryllisgewächse|blatt|#8A7BB0|SA|km|5|dmts2 allicin1 hexenol1|Violette Blüten. Zulu pflanzen ihn ums Haus, angeblich gegen Schlangen.
knoblauchranke|Knoblauchranke|Mansoa alliacea|Trompetenbaumgewächse|blatt|#6D7F45|SD|bt|8|dads3 dmts2|Kein Lauch, aber dieselben Schwefelstoffe. Würze am Amazonas.
toona|Toona-Sprossen (Xiangchun)|Toona sinensis|Mahagonigewächse|blatt|#8D3F37|CN|Bg|9|dmts2 glutamat2 caryophyllen1|Rote Frühlingstriebe, die nach Röstzwiebel schmecken. Klassisch zu Rührei.

# Mediterrane und europäische Kräuter
basilikum|Basilikum|Ocimum basilicum|Lippenblütler|blatt|#3E8F2E|MM NI|km|3|linalool3 estragol2 eugenol2 cineol1|Das Genueser Basilikum. Zerreißen statt schneiden und nie mitkochen.
thai_basilikum|Thai-Basilikum|Ocimum basilicum var. thyrsiflora|Lippenblütler|blatt|#4B6A3A|TH|kt|3|estragol3 linalool1 cineol1|Lila Stiele, Anisduft und hitzefester als italienisches.
zitronenbasilikum|Zitronenbasilikum|Ocimum × africanum|Lippenblütler|blatt|#7FB24A|ID TH ET|kt|4|citral3 linalool1 caryophyllen1|Als Kemangi roh zu gegrilltem Fisch.
tulsi|Indisches Basilikum (Tulsi)|Ocimum tenuiflorum|Lippenblütler|blatt|#5D6E45|NI TH|kt|4|eugenol3 meugenol2 caryophyllen2|Im Hinduismus heilig, in Thailand als Krapao im Wok.
baumbasilikum|Baumbasilikum|Ocimum gratissimum|Lippenblütler|blatt|#6E9048|WA ZA|bt|4|thymol2 eugenol2 cymen1|In Nigeria Scent Leaf. Würzt Pfeffersuppe.
kampferbasilikum|Kampferbasilikum|Ocimum kilimandscharicum|Lippenblütler|blatt|#71805A|ZA|kt|6|campher3 cineol1 limonen1|Wild am Kilimandscharo.
besobela|Besobela|Ocimum basilicum (Äthiopien)|Lippenblütler|bluete|#6B4A5A|ET|kt|7|linalool2 mcinnamat2 eugenol1|Heiliges Basilikum Äthiopiens für Berbere und Niter Kibbeh.
oregano|Oregano|Origanum vulgare subsp. hirtum|Lippenblütler|blatt|#6E7D3C|MM TR|km|3|carvacrol3 thymol1 cymen1 gterpinen1|Getrocknet stärker als frisch. Der griechische ist der kräftigste.
dost|Dost (Wilder Majoran)|Origanum vulgare|Lippenblütler|blatt|#A9688C|HH NO KA|kg|3|germacren2 caryophyllen2 sabinen1 cymen1|Unser heimischer Oregano, fast ohne Carvacrol und darum milder.
majoran|Majoran|Origanum majorana|Lippenblütler|blatt|#8E9C6A|TR MM HH|km|3|terpinen4ol3 sabinen1 gterpinen1 terpineol1|Das Wurstkraut. Süßlicher als Oregano, weil ihm Carvacrol fehlt.
zatar_kraut|Zatar-Kraut (Syrischer Ysop)|Origanum syriacum|Lippenblütler|blatt|#8A9168|TR|km|6|carvacrol3 thymol2 gterpinen1|Vermutlich der Ysop der Bibel. Gab der Mischung ihren Namen.
diktam|Kretischer Diktam|Origanum dictamnus|Lippenblütler|blatt|#B9C2A8|MM|km|13|carvacrol3 cymen2 gterpinen1|Wächst wild nur in Kretas Schluchten.
thymian|Thymian|Thymus vulgaris|Lippenblütler|blatt|#74804F|MM|km|3|thymol3 cymen2 gterpinen1 linalool1|Thymol wirkt so antiseptisch, dass es im Mundwasser steckt.
zitronenthymian|Zitronenthymian|Thymus × citriodorus|Lippenblütler|blatt|#9FB04B|MM|km|4|citral2 geraniol2 thymol1|Eine Kreuzung, die Geraniol statt Thymol bildet.
quendel|Quendel (Feldthymian)|Thymus serpyllum|Lippenblütler|blatt|#9A6C98|HH NO KA|kg|3|thymol2 carvacrol2 geraniol1|Polster auf trockenen Wiesen. Würzt Wild und Lamm.
kuemmelthymian|Kümmel-Thymian|Thymus herba-barona|Lippenblütler|blatt|#8C6E86|MM|km|6|scarvon3 thymol1 carvacrol1|Aus Korsika und Sardinien. Kräutlein mit Kümmel-Carvon.
rosmarin|Rosmarin|Salvia rosmarinus|Lippenblütler|blatt|#5E7A5A|MM MA|bm|3|cineol2 apinen2 campher2 verbenon2 borneol1|Tau des Meeres. Seit 2017 botanisch ein Salbei.
salbei|Salbei|Salvia officinalis|Lippenblütler|blatt|#97A68F|MM HH|bm|3|thujon3 campher2 cineol2 humulen1|In Butter gebraten verliert er seine Bitterkeit.
griechischer_salbei|Griechischer Salbei|Salvia fruticosa|Lippenblütler|blatt|#A7B09B|TR MM|bm|4|cineol3 campher1 caryophyllen1|Der übliche Salbei im Tee und im Handel der Levante.
lavendel|Lavendel|Lavandula angustifolia|Lippenblütler|bluete|#7A68B3|MM|bm|5|linalylacetat3 linalool3 campher1 ocimen1|In Herbes de Provence erst seit den 1970er-Jahren, vor allem für Touristen.
lorbeer|Lorbeer|Laurus nobilis|Lorbeergewächse|blatt|#6B7B4A|TR MM KA|Bm|2|cineol3 terpineol2 linalool1 eugenol1|Getrocknet besser als frisch, weil Bitterstoffe schwinden. Früh in den Topf.
bohnenkraut|Sommer-Bohnenkraut|Satureja hortensis|Lippenblütler|blatt|#6F8551|HH MM KA|kg|3|carvacrol3 gterpinen2 cymen1|Pfefferkraut, das Bohnen bekömmlich macht. Als Tschubriza Bulgariens Nationalwürze.
bergbohnenkraut|Berg-Bohnenkraut|Satureja montana|Lippenblütler|blatt|#62764B|MM KA|bm|4|carvacrol2 cymen2 linalool1 thymol1|Mehrjährig und herber. In der Provence heißt es Eselspfeffer.
thymbra|Thymian-Bohnenkraut|Satureja thymbra|Lippenblütler|blatt|#8E7F6A|TR MM|bm|6|carvacrol2 thymol2 gterpinen2|Rosa Bohnenkraut von Kreta. Damit legt man Oliven ein.
ysop|Ysop|Hyssopus officinalis|Lippenblütler|blatt|#56699B|KA MM HH|bg|4|pinocamphon3 bpinen2|Herbes Kraut im Chartreuse und in vielen Klostergärten.
estragon|Estragon|Artemisia dracunculus|Korbblütler|blatt|#5B8C3E|KA MM IR|kg|4|estragol3 ocimen2 limonen1|Der französische ist steril und lebt nur durch Teilung. Der russische schmeckt nach Heu.
kerbel|Kerbel|Anthriscus cerefolium|Doldenblütler|blatt|#76A955|KA MM HH|kg|4|estragol3 hexenol1 anethol1|Zart und flüchtig, für Fines Herbes erst am Ende zugeben.
petersilie|Petersilie|Petroselinum crispum|Doldenblütler|blatt|#357F2E|MM HH TR|kg|2|menthatrien3 myristicin2 apiol2 phellandren1|Glatte schmeckt kräftiger, krause sieht hübscher aus.
dill|Dillspitzen|Anethum graveolens|Doldenblütler|blatt|#4F8F3B|NO KA IR|kg|3|dillether3 phellandren3 limonen1|Der Dillether kommt nur im Kraut vor, nicht im Samen.
dillsamen|Dillsamen|Anethum graveolens|Doldenblütler|samen|#9A7B4B|NO KA NI|sg|3|scarvon3 limonen2 dillapiol1|Schmeckt nach Kümmel, denn es ist dasselbe Carvon.
liebstoeckel|Liebstöckel|Levisticum officinale|Doldenblütler|blatt|#4C7F36|HH KA|kg|3|ligustilid3 phellandren2 butylphthalid2 terpineol1|Heißt Maggikraut, obwohl in Maggi nie welches war.
liebstoeckelsamen|Liebstöckelsamen|Levisticum officinale|Doldenblütler|samen|#8C7044|HH KA|sg|5|phellandren3 ligustilid2|Würzt Essiggurken und Brot.
selleriesamen|Selleriesamen|Apium graveolens|Doldenblütler|samen|#80653E|MM NI US|sg|4|sedanolid3 butylphthalid2 limonen2 selinen2|Kaum ein Millimeter groß und kräftiger als jede Knolle.
schnittsellerie|Schnittsellerie|Apium graveolens var. secalinum|Doldenblütler|blatt|#4D8B34|MM CN HH|kg|2|butylphthalid2 sedanolid2 hexenol1 selinen1|Würzkraut mit dem vollen Aroma der Knolle.
suessdolde|Süßdolde|Myrrhis odorata|Doldenblütler|blatt|#7DB163|NO HH|kg|4|anethol3 limonen1 hexenol1|Natürliche Süße, spart beim Rhabarberkompott den halben Zucker.
gelbdolde|Gelbdolde (Alexandrinerkraut)|Smyrnium olusatrum|Doldenblütler|blatt|#8FAE3E|MM|km|6|phellandren2 curzerenon2 myrcen1|Römisches Gemüsekraut, das der Sellerie verdrängte.
gewuerzdolde|Gewürzdolde|Sison amomum|Doldenblütler|samen|#7D6848|MM HH|sm|8|sabinen2 germacren1 phellandren1|Einst falsches Amomum genannt und heute fast vergessen.
meerfenchel|Meerfenchel|Crithmum maritimum|Doldenblütler|blatt|#6FA08A|MM NO|km|8|gterpinen3 dillapiol2 nacl2|Klippenkraut, das salzig, zitrisch und etwas nach Karotte schmeckt.
wacholder|Wacholderbeere|Juniperus communis|Zypressengewächse|beere|#3A3F63|HH NO KA|bg|4|apinen3 myrcen2 sabinen2 limonen1|Ein Beerenzapfen, der zwei bis drei Jahre reift. Ohne ihn kein Gin.
beifuss|Beifuß|Artemisia vulgaris|Korbblütler|blatt|#7C8568|HH KA JP|kg|3|cineol2 campher2 thujon1 bitter1|Gänsebraten-Kraut. Die Knospen erntet man, bevor sie blühen.
wermut|Wermut|Artemisia absinthium|Korbblütler|blatt|#A3AF9D|HH MA KA|kg|4|absinthin3 thujon3 chamazulen1|Eines der bittersten Kräuter Europas und Namensgeber des Wermuts.|Thujon ist in hohen Dosen giftig.
eberraute|Eberraute|Artemisia abrotanum|Korbblütler|blatt|#8AA06E|HH KA|bg|4|cineol2 citral1 bitter1 campher1|Colakraut, das nach Zitrone und Cola duftet.
rainfarn|Rainfarn|Tanacetum vulgare|Korbblütler|blatt|#D5A81E|HH NO|kg|3|thujon3 campher2 bitter1|Englischer Osterpudding hieß nach ihm Tansy.|Thujon ist in hohen Dosen giftig.
balsamkraut|Balsamkraut (Marienblatt)|Tanacetum balsamita|Korbblütler|blatt|#8DAA72|TR HH|kg|6|rcarvon3 campher1 bitter1|Lesezeichen in Bibeln, dessen Duft in langen Predigten wach hielt.
schafgarbe|Schafgarbe|Achillea millefolium|Korbblütler|blatt|#D8D2C0|HH NO KA|kg|2|chamazulen2 cineol2 campher1 caryophyllen1|Junge Blätter zu Quark und Kartoffeln.
kamille|Kamille|Matricaria chamomilla|Korbblütler|bluete|#F1D24A|HH KA|kg|3|bisabolol3 chamazulen2|Blaues Öl aus gelben Blüten, das Chamazulen entsteht erst bei der Destillation.
ringelblume|Ringelblume|Calendula officinalis|Korbblütler|bluete|#F19A1E|MM HH|kg|2|cadinen3 ionon1|Der Safran der armen Leute, der färbt, aber kaum würzt.
borretsch|Borretsch|Borago officinalis|Raublattgewächse|blatt|#5877C0|MM HH|kg|2|nonadienal3 hexenol1|Gurkenkraut mit blauen Sternblüten für die Grüne Soße.|Enthält Pyrrolizidinalkaloide, nicht täglich essen.
pimpinelle|Pimpinelle|Sanguisorba minor|Rosengewächse|blatt|#5E9152|HH MM|kg|3|nonadienal2 hexenol2 gerbstoff1|Nussig-gurkig, Pflicht in der Frankfurter Grünen Soße.
sauerampfer|Sauerampfer|Rumex acetosa|Knöterichgewächse|blatt|#58993E|HH NO KA|kg|2|oxalsaeure3 hexenol1|Sauer durch Oxalsäure. Klassiker zu Lachs.
tripmadam|Tripmadam|Petrosedum rupestre|Dickblattgewächse|blatt|#8AAE8A|HH MM|kg|4|aepfelsaeure3 hexenol1|Fleischige Triebe, die nachts Äpfelsäure speichern und morgens am sauersten sind.
zitronenmelisse|Zitronenmelisse|Melissa officinalis|Lippenblütler|blatt|#7DB03E|TR HH MM|kg|3|citral3 citronellal2 caryophyllen1|Bienenkraut. Melissa heißt auf Griechisch Honigbiene.
pfefferminze|Pfefferminze|Mentha × piperita|Lippenblütler|blatt|#3C8F5A|HH US|kg|2|menthol3 menthon2 cineol1|Eine Zufallskreuzung, 1696 in England entdeckt.
gruene_minze|Grüne Minze|Mentha spicata|Lippenblütler|blatt|#4FA34A|MM TR NI|kg|2|rcarvon3 limonen1 cineol1|Carvon statt Menthol und deshalb mild und süß.
nana_minze|Nana-Minze|Mentha spicata var. crispa|Lippenblütler|blatt|#3F9B45|MA AR|km|3|rcarvon3 menthon1 limonen1|Die Minze im marokkanischen Tee.
japanische_minze|Japanische Minze|Mentha canadensis|Lippenblütler|blatt|#5BAA6B|JP CN|kg|4|menthol3 piperiton1|Bis zu 80 Prozent Menthol. Quelle für Tigerbalsam und Minzöl.
poleiminze|Poleiminze|Mentha pulegium|Lippenblütler|blatt|#8C7FB0|MM MA|km|4|pulegon3 menthon1|Häufig in Rezepten des Apicius und in Portugals Açorda.|Das Öl ist leberschädigend.
bergminze|Bergminze (Nepitella)|Clinopodium nepeta|Lippenblütler|blatt|#8FA77C|MM|km|6|pulegon2 menthon2 piperiton1|In Rom zu Artischocken, in der Toskana zu Steinpilzen.
katzenminze|Katzenminze|Nepeta cataria|Lippenblütler|blatt|#93A98B|HH KA|kg|3|nepetalacton3 citral1 geraniol1|Vor dem Teehandel Europas gewöhnlicher Kräutertee.
gundermann|Gundermann|Glechoma hederacea|Lippenblütler|blatt|#6C7FA8|HH NO KA|kg|2|germacren2 pinocamphon2 cineol1|Die Soldatenpetersilie würzte Bier, bevor Hopfen üblich wurde.
drachenkopf|Moldawischer Drachenkopf|Dracocephalum moldavica|Lippenblütler|blatt|#6D74B0|KA IR|kg|6|geranylacetat3 citral2 geraniol1|Türkische Melisse für Tee und Fischgerichte.
hopfen|Hopfen|Humulus lupulus|Hanfgewächse|bluete|#9CB04E|HH US|bg|5|humulen3 myrcen3 bitter2 caryophyllen1|Bitter und konservierend. Junge Triebe gelten als teuerstes Gemüse der Welt.
gagelstrauch|Gagelstrauch|Myrica gale|Gagelstrauchgewächse|blatt|#6E7F4E|NO HH|bg|7|myrcen2 cineol2 apinen1 nerolidol1|Hauptwürze der Grutbiere, die es vor dem Hopfenbier gab.
sumpfporst|Sumpfporst|Rhododendron tomentosum|Heidekrautgewächse|blatt|#7E7752|NO US|-|7|myrcen2 cymen1 caryoxid1|Wilder Rosmarin der Moore für Grutbier.|Schwach giftig, berauschend.
fichtensprosse|Fichtensprosse|Picea abies|Kieferngewächse|blatt|#8DBB4C|NO HH|Bg|5|bornylacetat3 limonen2 apinen1 camphen1|Hellgrüne Maiwipfel. Fester Teil der Neuen Nordischen Küche.
maedesuess|Mädesüß|Filipendula ulmaria|Rosengewächse|bluete|#EDE3C0|NO HH|kg|4|msalicylat3 anisaldehyd1|Süßte Met. Nach seinem alten Namen Spiraea wurde Aspirin benannt.
holunderbluete|Holunderblüte|Sambucus nigra|Moschuskrautgewächse|bluete|#F3EED0|HH NO|bg|3|rosenoxid3 linalool2 nerol1|Rosenoxid prägt auch Litschi und Gewürztraminer.
duftveilchen|Duftveilchen|Viola odorata|Veilchengewächse|bluete|#6A4BA8|MM HH|kg|15|ionon3 iron1|Ionon betäubt kurz die eigenen Rezeptoren, deshalb verschwindet der Duft und kehrt zurück.
johannisbeerknospe|Johannisbeerknospe|Ribes nigrum|Stachelbeergewächse|bluete|#5F5A35|MM NO HH|bg|16|mercaptomenthon2 caren2 sabinen1|Aus Burgund. Cassisduft ganz ohne Beere.
tagetes|Studentenblume (Imeretischer Safran)|Tagetes patula|Korbblütler|bluete|#E8921A|KA MX|kg|4|tagetenon2 ocimen2 terpinolen1 piperiton1|Gemahlene Blüten färben georgische Walnusssaucen goldgelb.
alkanna|Alkannawurzel (Ratan Jot)|Alkanna tinctoria|Raublattgewächse|wurzel|#6E1A2C|TR NI|wm|8|gerbstoff2 geosmin1|Reines Farbgewürz, das Rogan Josh tiefrot macht, sobald Fett dazukommt.|Enthält Pyrrolizidinalkaloide.
raute|Weinraute|Ruta graveolens|Rautengewächse|blatt|#6D8C82|MM HH|bm|4|undecanon3 bitter2|Bitterkraut der Römer. Steckt als Zweig in der Grappa alla Ruta.|Saft macht die Haut lichtempfindlich.
myrte|Myrte|Myrtus communis|Myrtengewächse|blatt|#48663D|MM MA|bm|5|cineol2 apinen2 linalool1 geranylacetat1|Sardiniens Spanferkel ruht auf Myrtenzweigen.
currykraut|Currykraut|Helichrysum italicum|Korbblütler|blatt|#B8B24A|MM|bm|4|nerol2 curcumen2 apinen1|Riecht nach Curry, ist aber in keinem Currypulver.
weisse_trueffel|Weiße Trüffel|Tuber magnatum|Trüffelverwandte|pilz|#D9C9A6|MM|-|90|dithiapentan3 dmts1 methylbutanal1|Die Alba-Trüffel lässt sich bis heute kaum züchten. Nur roh hobeln.
schwarze_trueffel|Schwarze Trüffel|Tuber melanosporum|Trüffelverwandte|pilz|#2B2321|MM AU|-|55|methylbutanal2 dmts2 octenol2|Die Périgord-Trüffel wächst an Eichen und Haseln, inzwischen auch in Westaustralien.
steinpilz|Getrockneter Steinpilz|Boletus edulis|Dickröhrlingsverwandte|pilz|#8E6B45|HH NO MM|-|9|octenol3 pyrazin2 glutamat2|Beim Trocknen entstehen Röstnoten. Gemahlen ein Umami-Pulver.
johannisbrot|Johannisbrot (Carob)|Ceratonia siliqua|Hülsenfrüchtler|schote|#5A3524|MM TR|Bm|4|maltol2 methylbutanal1 isovalerian1|Der Same gab dem Karat seinen Namen.
pomeranzenschale|Pomeranzenschale|Citrus × aurantium|Rautengewächse|frucht|#E3812A|MM KB|Bm|5|limonen3 linalylacetat1 nootkaton1 bitter2|Bitterorange aus Sevilla für Marmelade, aus Curaçao für den Likör.
orangenschale|Orangenschale|Citrus × sinensis|Rautengewächse|frucht|#F08A1C|MM CN US|Bm|3|limonen3 decanal2 octanal2 sinensal2 valencen1|Mehr als 90 Prozent Limonen. Das Orangige kommt vom winzigen Rest.
zitronenschale|Zitronenschale|Citrus × limon|Rautengewächse|frucht|#F5D327|MM NI|Bm|3|limonen3 citral2 gterpinen2 bpinen1|Nur das Gelbe abreiben, das Weiße ist bitter.
bergamotte|Bergamottschale|Citrus × bergamia|Rautengewächse|frucht|#CFC92E|MM|Bm|10|linalylacetat3 limonen2 linalool2|Wächst fast nur in Kalabrien. Aromatisiert Earl Grey.
salz|Meersalz|Natriumchlorid|Mineral|salz|#E9EEF2|MM HH AR SA|-|1|nacl3|Kein Gewürz, sondern ein Mineral. Ohne es bleiben aber fast alle Aromen flach.
rauchsalz|Rauchsalz|Natriumchlorid, geräuchert|Mineral|salz|#8D7A68|NO US|-|7|nacl3 guajacol2 syringol2|Tagelang über Buche, Erle oder Hickory geräuchert.

fieberklee|Fieberklee|Menyanthes trifoliata|Fieberkleegewächse|blatt|#6F9466|NO HH|kg|5|bitter3 gerbstoff1|Moorpflanze für Kräuterbitter und nordische Biere.|Geschützt.
wegwarte|Wegwarte (Zichorie)|Cichorium intybus|Korbblütler|wurzel|#5E3F2B|HH MM|wg|2|bitter2 pyrazin2 maltol1|Die geröstete Wurzel war der Muckefuck, der Kaffeeersatz in Preußen.
andorn|Andorn|Marrubium vulgare|Lippenblütler|blatt|#A9B49A|MM HH MA|km|3|bitter3 germacren1|Bitteres Bonbonkraut der Klostermedizin und in England Horehound genannt.
portulak|Portulak|Portulaca oleracea|Portulakgewächse|blatt|#79A957|TR MM IR|km|2|aepfelsaeure3 nacl1|Saftig-salzig im türkischen Joghurtsalat. Morgens saurer als abends.
moringa|Moringa (Meerrettichbaum)|Moringa oleifera|Bennussgewächse|blatt|#6F9A3E|NI ET WA|Bt|5|hbitc2 hexenol2|Wurzel mit Meerrettichschärfe, Blätter und Schoten für Sambar.
truthahnbeere|Truthahnbeere (Erbsen-Aubergine)|Solanum torvum|Nachtschattengewächse|beere|#7C9A4A|KB TH WA|bt|4|bitter2 hexenol2|Grüne Kügelchen, die im grünen Curry zwischen den Zähnen platzen.
yerba_buena|Yerba Buena|Clinopodium douglasii|Lippenblütler|blatt|#83A76E|US|kg|6|pulegon2 menthon2 campher1|Nach diesem Kraut hieß San Francisco bis 1847.
zicao|Zicao (Purpurwurzel)|Lithospermum erythrorhizon|Raublattgewächse|wurzel|#5A1B3A|CN JP|wg|10|gerbstoff2 methylbutanal1|Färbt Sichuans rotes Chiliöl und in Japan höfische Seide purpurn.|Enthält Pyrrolizidinalkaloide.

# Naher Osten, Persien, Arabien
safran|Safran|Crocus sativus|Schwertliliengewächse|faden|#C2321A|IR MM NI|wm|60|safranal3 picrocrocin3|Rund 150 Blüten für ein Gramm. Safranal entsteht erst beim Trocknen aus Picrocrocin.
sumach|Sumach|Rhus coriaria|Sumachgewächse|pulver|#7E1F2C|TR IR MM|bm|5|aepfelsaeure3 gerbstoff3|Säuerte Speisen, bevor die Zitrone in den Westen kam.
berberitze|Berberitze|Berberis vulgaris|Berberitzengewächse|beere|#A31C2B|IR KA|bg|6|aepfelsaeure3 zitronensaeure1 bitter1|Rubinrote Säuretupfer im persischen Zereshk Polo.
golpar|Golpar (Persischer Bärenklau)|Heracleum persicum|Doldenblütler|samen|#B49C5F|IR|sm|10|octylacetat3 bitter1|Wird fälschlich oft als Engelwurz verkauft. Zu Granatapfel und Bohnen.|Pflanzensaft kann Hautverbrennungen auslösen.
granatapfelkerne|Granatapfelkerne (Anardana)|Punica granatum|Weiderichgewächse|samen|#8A2433|IR NI KA AR|Bm|7|zitronensaeure3 gerbstoff2 furaneol1|Getrocknete Samen wilder Granatäpfel säuern Chana Masala.
rosenbluete|Damaszener-Rose|Rosa × damascena|Rosengewächse|bluete|#D66A8E|IR TR MA KA AR|bm|12|citronellol3 geraniol2 phenylethanol2 rosenoxid1 damascenon2|Vor Sonnenaufgang gepflückt. Vier Tonnen Blüten ergeben ein Kilo Öl.
sesam|Sesam|Sesamum indicum|Sesamgewächse|samen|#E6D3A3|NI TR WA|sm|2|furfurylthiol3 pyrazin3 guajacol1|Roh fast geruchlos. Erst das Rösten erzeugt den Kaffeeduftstoff Furfurylthiol.
schwarzer_sesam|Schwarzer Sesam|Sesamum indicum|Sesamgewächse|samen|#26221F|JP CN|sg|4|pyrazin3 furfurylthiol2 bitter1|Ungeschält, herber und mit mehr Mineralstoffen.
mastix|Mastix|Pistacia lentiscus var. chia|Sumachgewächse|harz|#EADFA8|TR MM|-|28|apinen3 myrcen2 verbenon1|Tränen des Mastixstrauchs, die nur im Süden der Insel Chios geerntet werden.
loomi|Loomi (Getrocknete Limette)|Citrus × aurantiifolia|Rautengewächse|frucht|#4A3A2B|AR IR|Bm|6|zitronensaeure3 limonen2 geosmin1 terpineol1|In Salzwasser gekocht und in der Sonne schwarz getrocknet. Kommt aus dem Oman.
weihrauch|Weihrauch|Boswellia sacra|Balsambaumgewächse|harz|#EFE3BF|AR ET|-|26|apinen3 limonen2 verbenon1 cymen1|Im Dhofar legt man die hellsten Tränen in Trinkwasser und Eis.
myrrhe|Myrrhe|Commiphora myrrha|Balsambaumgewächse|harz|#7E3E22|ET AR|-|20|curzerenon3 bitter2|Würzte in der Antike Wein.|Nur in kleinsten Mengen verwenden.
orangenbluete|Orangenblüte|Citrus × aurantium|Rautengewächse|bluete|#FBF6E4|MA TR MM|Bm|13|linalool2 manthranilat2 nerolidol1 nerol2 indol1|Als Blütenwasser in Gazellenhörnchen. Das Öl heißt Neroli.
saflor|Saflor (Färberdistel)|Carthamus tinctorius|Korbblütler|faden|#D9581E|ET TR MX|sm|3|hexanal2 gerbstoff1|Der falsche Safran färbt, schmeckt aber nach fast nichts. Touristenfalle auf vielen Basaren.
kaffee|Kaffee|Coffea arabica|Rötegewächse|nuss|#3B2114|ET AR SD|bt|6|furfurylthiol3 pyrazin2 guajacol2 methylbutanal1|Als Gewürz in Rubs, Mole und Schokolade. Heimat ist das Hochland von Kaffa.

# Afrika
koseret|Koseret|Lippia abyssinica|Eisenkrautgewächse|blatt|#7E9068|ET|bt|9|linalool3 germacren1 campher1|Würzt mit Niter Kibbeh das Tatar Kitfo.
tena_adam|Tena Adam|Ruta chalepensis|Rautengewächse|blatt|#7F9E8A|ET MM|bm|7|undecanon3 octylacetat1 bitter1|Adams Gesundheit: Ein Zweig Raute kommt in Äthiopien in den Kaffee.
njangsa|Njangsa|Ricinodendron heudelotii|Wolfsmilchgewächse|nuss|#C99A4E|WA|Bt|7|pyrazin2 hexanal2|Nussige Samen, die Fischsuppen binden.
dawadawa|Dawadawa (Iru, Soumbala)|Parkia biglobosa|Hülsenfrüchtler|nuss|#3E2A20|WA|Bt|6|isovalerian2 pyrazin2 glutamat3|Fermentierte Baumsamen, das Umami Westafrikas. Riecht streng, schmeckt rund.
prekese|Prekese (Aridan)|Tetrapleura tetraptera|Hülsenfrüchtler|schote|#4C2C1E|WA|Bt|8|furaneol2 isovalerian1 gerbstoff1|Vierflügelige Schote für Palmnusssuppe, süßlich und streng zugleich.
baobab|Baobab-Fruchtpulver|Adansonia digitata|Malvengewächse|pulver|#E8D9B8|WA ZA MG|Bt|6|zitronensaeure3 weinsaeure2|Das Fruchtmark trocknet schon am Baum.
hibiskus|Hibiskus (Roselle)|Hibiscus sabdariffa|Malvengewächse|bluete|#9B1838|WA ET MX KB AR|st|3|hcs2 aepfelsaeure2 gerbstoff1|Karkadé, Bissap, Agua de Jamaica: ein Getränk, viele Namen.
tamarinde|Tamarinde|Tamarindus indica|Hülsenfrüchtler|schote|#6B3F24|ET SI TH MX AR ZA|Bt|3|weinsaeure3 furaneol1 methylbutanal1|Stammt aus Afrika, heißt aber arabisch Dattel Indiens. Steckt auch in Worcestersauce.
buchu|Buchu|Agathosma betulina|Rautengewächse|blatt|#7C9A5B|SA|bm|15|mercaptomenthon3 menthon2 limonen1|Fynbos-Kraut der Khoisan mit Cassisduft.
rosengeranie|Rosengeranie|Pelargonium graveolens|Storchschnabelgewächse|blatt|#8FB07E|SA MG|bm|6|citronellol3 geraniol2 menthon1 rosenoxid1|Ein Blatt im Kuchenboden duftet nach Rose.
ylang|Ylang-Ylang|Cananga odorata|Annonengewächse|bluete|#D9CF3E|MG ID|Bt|17|benzylacetat2 linalool2 germacren2 caryophyllen1|Parfümblüte der Komoren, sparsam in Eis und Schokolade.
kombava_schale|Makrut-Limettenschale (Kombava)|Citrus hystrix|Rautengewächse|frucht|#5B8C2E|MG TH ID|Bt|7|bpinen3 limonen2 sabinen2 citronellal1|Runzlige Limette. Auf La Réunion reibt man sie über Rougail.

# Südasien
curryblatt|Curryblatt|Bergera koenigii|Rautengewächse|blatt|#3E7A35|SI NI SA|bt|3|caryophyllen2 sabinen2 apinen2 linalool1|Frisch in heißes Fett geben. Getrocknet ist es fast wertlos.
tejpat|Tejpat (Indischer Lorbeer)|Cinnamomum tamala|Lorbeergewächse|blatt|#7F8650|NI|Bm|4|eugenol3 zimtaldehyd1 linalool1 caryophyllen1|Drei Längsnerven statt einem. Riecht nach Nelke und Zimt.
kokum|Kokum|Garcinia indica|Clusiaceae|frucht|#4A1530|SI|Bt|6|hcs3 gerbstoff1|Violette Fruchtschalen, die Goas Fischcurrys säuern.
malabar_tamarinde|Malabar-Tamarinde (Kudampuli)|Garcinia gummi-gutta|Clusiaceae|frucht|#2E211C|SI|Bt|6|hcs3 guajacol2|Geräucherte Fruchtsegmente. In Sri Lanka heißen sie Goraka.
amchur|Amchur (Mangopulver)|Mangifera indica|Sumachgewächse|pulver|#CBB078|NI|Bt|4|zitronensaeure2 aepfelsaeure2 caren1 ocimen1|Grüne Mangos, in Scheiben sonnengetrocknet und gemahlen.
kachri|Kachri|Cucumis callosus|Kürbisgewächse|pulver|#B08D4F|NI|sm|6|aepfelsaeure2 nonadienal2|Wilde Wüstenmelone aus Rajasthan, die Fleisch zart macht.
kala_namak|Kala Namak (Schwarzsalz)|Natriumchlorid mit Sulfiden|Mineral|salz|#B08A8E|NI|-|4|nacl3 h2s3|Steinsalz, mit Holzkohle und Harad-Früchten gebrannt. Riecht nach Ei, ideal für vegane Eiergerichte.
weisser_mohn|Weißer Mohn (Khus Khus)|Papaver somniferum|Mohngewächse|samen|#EDE5CE|NI|sm|5|hexanal2 pyrazin1|Bindet Kormas und Bengalens Posto.
mohn|Blaumohn|Papaver somniferum|Mohngewächse|samen|#4A5468|HH KA TR|sg|3|pyrazin2 hexanal2|Nussig nach dem Rösten. Eine Kapsel enthält Tausende Samen.
chironji|Chironji|Buchanania lanzan|Sumachgewächse|nuss|#C28F5C|NI|Bm|11|hexanal2 pyrazin1 benzaldehyd1|Mandelige Samen für Halwa und Schah-Kormas.
kewra|Kewra (Pandanusblüte)|Pandanus odorifer|Schraubenbaumgewächse|bluete|#E9DDA0|NI SI|bt|16|pemethylether3 terpinen4ol1|Das Blütenwasser parfümiert Biryani und Rasgulla.
betelblatt|Betelblatt (Paan)|Piper betle|Pfeffergewächse|blatt|#3B7C3C|NI TH SI|bt|5|chavicol3 eugenol2 caryophyllen1|Hülle für süßes Paan nach dem Essen.|Mit Arekanuss gekaut krebserregend.
speisekampfer|Speisekampfer (Pacha Karpooram)|Cinnamomum camphora|Lorbeergewächse|harz|#F2F6F6|SI CN|Bt|14|campher3 cineol1 borneol2|Ein Hauch davon parfümiert Payasam und Tempel-Laddu.|Schon wenige Gramm sind giftig, nur Speisequalität verwenden.
jasmin|Jasminblüte|Jasminum sambac|Ölbaumgewächse|bluete|#F7F5E6|NI CN ID|bt|14|benzylacetat3 linalool2 jasmon2 indol2|Nachts geerntet, wenn die Knospen aufgehen. Das bisschen Indol macht sie sinnlich.

# Ostasien
shiso_gruen|Grünes Shiso|Perilla frutescens var. crispa|Lippenblütler|blatt|#4F9C46|JP CN|kg|4|perillaldehyd3 limonen2 caryophyllen1|Liegt unter Sashimi und wird in Tempura gebacken.
shiso_rot|Rotes Shiso|Perilla frutescens var. crispa|Lippenblütler|blatt|#7B2A52|JP CN|kg|4|perillaldehyd3 linalool1 gerbstoff1|Färbt Umeboshi und eingelegten Ingwer.
perilla|Koreanische Perilla (Kkaennip)|Perilla frutescens var. frutescens|Lippenblütler|blatt|#5B8A4C|JP|kg|4|perillaketon3 caryophyllen1|Größer und krautiger als Shiso, Hülle für Grillfleisch.
perillasamen|Perillasamen (Deulkkae)|Perilla frutescens|Lippenblütler|samen|#8C7358|JP NI|sg|5|pyrazin3 hexanal1|Gemahlen macht er koreanische Suppen sämig und nussig.
mitsuba|Mitsuba|Cryptotaenia japonica|Doldenblütler|blatt|#5CA04A|JP|kg|5|germacren2 selinen2 menthatrien1|Japanische Petersilie zwischen Kerbel und Sellerie.
yuzu|Yuzuschale|Citrus × junos|Rautengewächse|frucht|#F0C62C|JP CN|Bg|20|limonen3 linalool2 gterpinen1 terpinolen1|Kälteresistente Zitrusfrucht. Japaner baden zur Wintersonnenwende darin.
chenpi|Chenpi (Gereifte Mandarinenschale)|Citrus reticulata|Rautengewächse|frucht|#B5622A|CN|Bg|9|limonen3 manthranilat2 gterpinen2 sinensal1|Reift jahrzehntelang. Alte Schalen aus Xinhui werden versteigert.
buddhas_hand|Buddhas Hand (Fingerzitrone)|Citrus medica var. sarcodactylis|Rautengewächse|frucht|#F2CB22|CN NI|Bg|15|limonen3 gterpinen3 citral1|Zitrone nur aus Schale, ganz ohne Saft.
maqaw|Maqaw (Litsea)|Litsea cubeba|Lorbeergewächse|beere|#5D5A36|CN ID|Bt|13|citral3 limonen2 caryophyllen1|Bergpfeffer der Atayal auf Taiwan: Pfeffer, Ingwer, Zitronengras in einer Beere.
houttuynia|Houttuynia (Fischminze)|Houttuynia cordata|Molchschwanzgewächse|blatt|#6E8F6A|CN TH|kg|4|undecanon3 myrcen2 decanal1|Schmeckt nach Fisch und Koriander. In Sichuan isst man die Wurzel.
osmanthus|Osmanthusblüte|Osmanthus fragrans|Ölbaumgewächse|bluete|#F0A83A|CN|bg|15|ionon3 decalacton3 linalool2|Riecht nach Aprikose und Leder. Aromatisiert Tee und Gelee.
chrysantheme|Chrysanthemenblüte|Chrysanthemum × morifolium|Korbblütler|bluete|#F4E06A|CN JP|kg|5|borneol2 campher2 cineol1|Kühlender Blütentee zu Dim Sum.
rotes_reispulver|Rotes Reispulver|Monascus purpureus|Schlauchpilze|pulver|#8B1E2B|CN|-|6|glutamat2 maltol1 furaneol1|Mit Schimmelpilz fermentierter Reis färbt Pekingente und Char Siu.|Enthält Monacolin K, das wie ein Cholesterinsenker wirkt.
shiitake|Getrockneter Shiitake|Lentinula edodes|Schwindlingsverwandte|pilz|#7A5538|JP CN|-|8|lenthionin3 glutamat3 octenol1|Lenthionin bildet sich erst beim Trocknen und Einweichen.
kombu|Kombu|Saccharina japonica|Braunalgen|blatt|#33402E|JP|-|8|glutamat3 nacl2 ionon1|Aus dieser Alge isolierte Kikunae Ikeda 1908 das Umami.
nori|Nori|Neopyropia yezoensis|Rotalgen|blatt|#22332A|JP|-|6|glutamat3 ionon2 pyrazin1|Geröstetes Algenblatt für Onigiri und Furikake.
dulse|Dulse (Lappentang)|Palmaria palmata|Rotalgen|blatt|#6B2238|NO US|-|8|glutamat2 nacl2 dmts1|Seit über tausend Jahren auf Island gesammelt. Gebraten erinnert sie an Speck.

# Südostasien
zitronengras|Zitronengras|Cymbopogon citratus|Süßgräser|blatt|#B9C26A|TH SI ID KB ZA|kt|2|citral3 myrcen2 geraniol1|Nur das untere Drittel ist zart. Andrücken und mitkochen.
makrutblatt|Makrut-Limettenblatt|Citrus hystrix|Rautengewächse|blatt|#2F7D3A|TH ID|Bt|5|citronellal3 citronellol1 linalool1|Das Doppelblatt in Currys und Tom Yam. Der alte Handelsname Kaffernlimette enthält ein rassistisches Schimpfwort.
pandan|Pandanblatt|Pandanus amaryllifolius|Schraubenbaumgewächse|blatt|#3E8E41|ID TH SI|bt|4|acetylpyrrolin3 hexenol1|Die Vanille Südostasiens, mit demselben Duftstoff wie in Basmatireis.
langer_koriander|Langer Koriander (Culantro)|Eryngium foetidum|Doldenblütler|blatt|#43863A|KB MX TH SD|kt|4|dodecenal3 decenal1|Intensiver als Korianderblatt und hält Mitkochen aus.
vietnamesischer_koriander|Vietnamesischer Koriander (Rau Răm)|Persicaria odorata|Knöterichgewächse|blatt|#5C7A3A|TH ID|kt|4|decanal2 dodecenal2 polygodial1|Pfeffriger Koriander zu Entensalat und Laksa.
reisfeldpflanze|Reisfeldpflanze (Ngò Om)|Limnophila aromatica|Wegerichgewächse|blatt|#6BA35A|TH CN|kt|5|limonen3 perillaldehyd2 ocimen1|Zitrus und Kreuzkümmel in einer Wasserpflanze. Für Canh Chua.
vietnamesische_melisse|Vietnamesische Melisse (Kinh Giới)|Elsholtzia ciliata|Lippenblütler|blatt|#7C9F58|TH CN|kt|5|citral2 elsholtzia3|Gesägte Blätter auf dem Kräuterteller zu Bún Chả.
wilder_betel|Wilder Betel (Lá Lốt)|Piper sarmentosum|Pfeffergewächse|blatt|#2F6E33|TH ID|kt|4|caryophyllen2 asaron1 myristicin1|Glänzende Blätter, in denen Vietnam Rindfleisch grillt.
schmetterlingserbse|Schmetterlingserbse|Clitoria ternatea|Hülsenfrüchtler|bluete|#3247A8|TH ID|st|6|hexenol2 gerbstoff1|Färbt Reis tiefblau, mit Zitrone kippt die Farbe nach Violett.
salam|Salamblatt (Daun Salam)|Syzygium polyanthum|Myrtengewächse|blatt|#6C7A42|ID|Bt|4|octanal2 decanal1 nerolidol2|Indonesischer Lorbeer, leicht säuerlich und unersetzlich in Rendang.
kluwak|Kluwak (Keluak)|Pangium edule|Achariaceae|nuss|#2A1E1A|ID|Bt|10|glutamat2 octenol2 methylbutanal1|Schwarze, fermentierte Kerne für Rawon.|Roh durch Blausäure tödlich giftig, muss wochenlang in Asche reifen.
kemiri|Kemirinuss (Kerzennuss)|Aleurites moluccanus|Wolfsmilchgewächse|nuss|#E4CFA4|ID AU|Bt|4|hexanal2 pyrazin2|Bindet Currypasten. Auf Hawaii brannte sie als Kerze.|Roh giftig, immer rösten.
asam_gelugur|Asam Gelugur|Garcinia atroviridis|Clusiaceae|frucht|#8B5A34|TH ID|Bt|5|hcs3 aepfelsaeure2|Getrocknete Scheiben säuern Asam Laksa, fälschlich als Tamarindenscheiben verkauft.

# Australien und Ozeanien
zitronenmyrte|Zitronenmyrte|Backhousia citriodora|Myrtengewächse|blatt|#7FA04A|AU|Bm|9|citral3 linalool1|Mit über 90 Prozent Citral im Öl zitroniger als jede Zitrone.
anismyrte|Anismyrte|Syzygium anisatum|Myrtengewächse|blatt|#6D9150|AU|Bm|10|anethol3 estragol1|Regenwaldbaum mit einem der höchsten Anetholgehalte der Welt.
zimtmyrte|Zimtmyrte|Backhousia myrtifolia|Myrtengewächse|blatt|#9A7648|AU|Bm|10|elemicin3 myrcen1|Riecht nach Zimt, enthält aber keinen Zimtaldehyd, sondern Elemicin.
erdbeereukalyptus|Erdbeer-Eukalyptus|Eucalyptus olida|Myrtengewächse|blatt|#A4A861|AU|Bm|13|mcinnamat3 cineol1|Bis zu 98 Prozent Methylcinnamat. Schmeckt nach Beerengrütze.
zitroneneisenrinde|Zitronen-Eisenrinde|Eucalyptus staigeriana|Myrtengewächse|blatt|#8FA45E|AU|Bm|9|limonen2 citral3 phellandren1|Eukalyptus mit Zitrone und einem Hauch Rosmarin.
pfefferminz_eukalyptus|Pfefferminz-Eukalyptus|Eucalyptus dives|Myrtengewächse|blatt|#7F9C8C|AU|Bm|8|piperiton3 phellandren2|Quelle für Piperiton, aus dem man Menthol herstellt.
minzstrauch|Rundblättriger Minzstrauch|Prostanthera rotundifolia|Lippenblütler|blatt|#9A7DB5|AU|bm|9|cineol3 caryophyllen1 menthon1|Heimische Buschminze, erfrischend und leicht pfeffrig.
akudjura|Akudjura (Buschtomate)|Solanum centrale|Nachtschattengewächse|frucht|#9A5A2E|AU|sm|14|furaneol3 glutamat2 pyrazin1|Wüstentomate der Aborigines, die am Strauch trocknet: Karamell und Tamarillo.|Nur ganz reif essbar.
akaziensamen|Akaziensamen (Wattleseed)|Acacia victoriae|Hülsenfrüchtler|samen|#4E3526|AU|bm|12|pyrazin3 furfurylthiol2 methylbutanal1|Geröstet zwischen Kaffee, Haselnuss und Schokolade.
salzbusch|Salzbusch|Atriplex nummularia|Fuchsschwanzgewächse|blatt|#A7B7AE|AU SA|bm|6|nacl3 hexenol1|Graublaue Blätter speichern Salz. Füttert auch Salzbuschlämmer.
fingerlimette|Fingerlimette|Citrus australasica|Rautengewächse|frucht|#D88A9A|AU|Bm|26|zitronensaeure3 limonen2 citronellal1|Perlen, die im Mund platzen, bekannt als Limettenkaviar.
kawakawa|Kawakawa|Piper excelsum|Pfeffergewächse|blatt|#4F8A45|AU|bm|10|myristicin2 elemicin2 caryophyllen1|Neuseelands Pfefferblatt. Löcher vom Raupenfraß gelten als Qualitätszeichen.

# Amerika
kakao|Kakao|Theobroma cacao|Malvengewächse|nuss|#4B2A1C|MX SD WA KB|Bt|7|methylbutanal3 pyrazin3 gerbstoff1 linalool1|Die Azteken tranken ihn mit Chili und Vanille. Die Bohnen waren Geld.
annatto|Annatto (Achiote)|Bixa orellana|Annattogewächse|samen|#B5371B|SD MX KB ZA|bt|4|humulen2 germacren2 geosmin1|Färbt Cheddar und Cochinita pibil. Bixin war Körperbemalung.
epazote|Epazote|Dysphania ambrosioides|Fuchsschwanzgewächse|blatt|#5D8246|MX SD|kt|4|ascaridol3 cymen2 limonen1|Riecht nach Teer und Zitrus. Macht schwarze Bohnen bekömmlich.|Das Öl ist giftig, das Kraut sparsam verwenden.
hoja_santa|Hoja Santa|Piper auritum|Pfeffergewächse|blatt|#4D8B4E|MX US|bt|6|safrol3 terpinolen1 linalool1|Herzblätter, so groß wie Teller. Schmecken nach Root Beer und Anis.|Enthält Safrol.
mexikanischer_oregano|Mexikanischer Oregano|Lippia graveolens|Eisenkrautgewächse|blatt|#7F8446|MX US|bt|4|carvacrol3 thymol2 cineol1 limonen1|Verwandt mit Verbene, nicht mit Oregano. Zitrischer und kräftiger.
avocadoblatt|Avocadoblatt|Persea americana var. drymifolia|Lorbeergewächse|blatt|#55703A|MX|Bt|5|estragol3 anethol1 caryophyllen1|Geröstet über Bohnen aus Oaxaca. Nur die mexikanische Rasse duftet nach Anis.
papalo|Pápalo|Porophyllum ruderale|Korbblütler|blatt|#76A070|MX SD|kt|5|limonen2 myrcen2 decanal2|Zwischen Koriander, Rucola und Gummi. Gehört auf die Cemita in Puebla.
pipicha|Pipicha|Porophyllum linaria|Korbblütler|blatt|#8AA05C|MX|kt|6|apinen2 limonen2 dodecenal1|Schmale Blätter, zitroniger als Pápalo.
mexikanischer_estragon|Mexikanischer Estragon|Tagetes lucida|Korbblütler|blatt|#E0A92A|MX|kt|5|estragol3 anethol2 meugenol1|Yauhtli der Azteken, übersteht Hitze besser als Estragon.
mexikanischer_lorbeer|Mexikanischer Lorbeer|Litsea glaucescens|Lorbeergewächse|blatt|#80905C|MX|Bt|6|cineol3 linalool2 sabinen1|Schmaler und milder als europäischer Lorbeer.|In Mexiko gefährdet.
aztekisches_suesskraut|Aztekisches Süßkraut|Phyla scaberrima|Eisenkrautgewächse|blatt|#7A9A4E|MX KB|kt|9|hernandulcin3 campher2|Schon 1570 beschrieben. Das Süßmolekül wurde erst 1985 gefunden.
damiana|Damiana|Turnera diffusa|Passionsblumengewächse|blatt|#A6A04E|MX US|bt|7|cineol2 cymen2 caryoxid1 bitter1|Angeblich steckte ihr Likör in der ersten Margarita.
rosita_de_cacao|Rosita de Cacao|Quararibea funebris|Malvengewächse|bluete|#C9B07A|MX|Bt|15|sotolon3 maltol1|Blüten für den Schaum des Tejate in Oaxaca. Duften nach Ahornsirup.
pixtle|Pixtle (Mamey-Kern)|Pouteria sapota|Sapotengewächse|nuss|#7E4A32|MX|Bt|9|benzaldehyd3 methylbutanal1|Geräucherter Kern der Mamey-Sapote mit Bittermandelton.|Roh giftig, wird lange gekocht und geräuchert.
kuba_oregano|Kubanischer Oregano|Coleus amboinicus|Lippenblütler|blatt|#8FB27C|KB SI ZA|kt|3|carvacrol3 cymen1 caryophyllen1|Samtige, saftige Blätter. In Indien backt man sie im Teig aus.
quassia|Quassiaholz|Quassia amara|Bittereschengewächse|rinde|#E0C98E|KB SD|Bt|8|quassin3|50-mal bitterer als Chinin. Würzt Kräuterliköre.
mauby|Mauby-Rinde|Colubrina elliptica|Kreuzdorngewächse|rinde|#6D4029|KB|Bt|7|bitter3|Trinidads bittersüßes Rindengetränk mit Anis und Zimt.
angosturarinde|Angosturarinde|Angostura trifoliata|Rautengewächse|rinde|#8A6544|SD KB|Bt|13|bitter3 cadinen2 caryophyllen1|Der berühmte Angostura Bitter enthält sie nicht. Er heißt nach der Stadt.
huacatay|Huacatay (Schwarze Minze)|Tagetes minuta|Korbblütler|blatt|#46703A|SD|kt|6|tagetenon3 ocimen2 limonen1|Weder schwarz noch Minze: die grüne Seele peruanischer Saucen.
muna|Muña (Andenminze)|Minthostachys mollis|Lippenblütler|blatt|#7DA06A|SD|kt|6|menthon3 pulegon3|Tee gegen die Höhenkrankheit und Schutz für eingelagerte Kartoffeln.
boldo|Boldo|Peumus boldus|Monimiaceae|blatt|#6A7E50|SD|Bt|6|ascaridol2 cineol2 cymen2|Chiles Lorbeer mit Kampfer- und Zitrusnote.|Nicht dauerhaft verwenden.
zitronenverbene|Zitronenverbene|Aloysia citrodora|Eisenkrautgewächse|blatt|#93BD55|SD MA MM SA|bm|5|citral3 limonen2 curcumen1|Feinster Zitronenduft aller Kräuter. In Frankreich Verveine.
parakresse|Parakresse (Jambú)|Acmella oleracea|Korbblütler|bluete|#D9B52A|SD MG|kt|9|spilanthol3 caryophyllen1|Elektrisierende Knospen. In Belém gehört Jambú in Tacacá.
stevia|Stevia|Stevia rebaudiana|Korbblütler|blatt|#6BA84A|SD|kt|5|steviosid3 hexenol1|Süßkraut der Guaraní, bis zu 300-mal süßer als Zucker.
puxuri|Puxuri|Licaria puchury-major|Lorbeergewächse|nuss|#5A3A29|SD|Bt|13|safrol3 cineol2 eugenol1|Brasilianische Muskatbohne vom Rio Negro.|Enthält Safrol.
file|Filé-Pulver|Sassafras albidum|Lorbeergewächse|pulver|#8A9A4E|US|Bg|6|myrcen2 citral1 linalool1 ocimen1|Gemahlene Sassafrasblätter der Choctaw. Bindet Gumbo erst nach dem Kochen.
gewuerzstrauch|Wohlriechender Fieberstrauch (Spicebush)|Lindera benzoin|Lorbeergewächse|beere|#A83A26|US|bg|11|phellandren2 cineol2 caryophyllen1 myrcen1|Rote Beeren, die in Appalachia Piment ersetzen.
wintergruen|Wintergrün|Gaultheria procumbens|Heidekrautgewächse|blatt|#2E6E4A|US|bg|6|msalicylat3|Fast reines Methylsalicylat: der Geschmack amerikanischer Kaugummis.|Das Öl ist stark giftig.
zuckerbirke|Zuckerbirkenrinde|Betula lenta|Birkengewächse|rinde|#5B4038|US|Bg|7|msalicylat3 syringol1|Aus ihr braute man Birch Beer.
kalifornischer_lorbeer|Kalifornischer Lorbeer|Umbellularia californica|Lorbeergewächse|blatt|#4F7340|US|Bm|7|umbellulon3 cineol2|Dreimal so stark wie Lorbeer.|Umbellulon kann Kopfschmerzen auslösen.
goldmelisse|Goldmelisse (Oswego-Tee)|Monarda didyma|Lippenblütler|bluete|#D22B3C|US HH|kg|5|linalool2 thymol1 citral1|Nach der Boston Tea Party trank man sie statt Tee.
wilde_monarde|Wilde Monarde|Monarda fistulosa|Lippenblütler|bluete|#A884C4|US|kg|5|carvacrol2 thymol2 cymen2|Amerikas wilder Oregano, Würze für Wild und Bohnen.
anis_ysop|Anis-Ysop (Agastache)|Agastache foeniculum|Lippenblütler|bluete|#8C7CC4|US|kg|5|estragol3 limonen1 anethol1|Weder Anis noch Ysop, sondern Bienenweide der Prärie.
hatch_chili|New-Mexico-Chili (Hatch)|Capsicum annuum|Nachtschattengewächse|schote|#7C9A34|US|sg|5|ibmp2 capsaicin1 pyrazin2|Wird im Herbst an jeder Straßenecke in Drahttrommeln geröstet.
`;

  /* Ausgestorben: kein sammelbares Gewürz, sondern der Preis für eine vollständige Bibliothek. */
  const LEGENDE = 'silphion|Silphion|Ferula (Art unbekannt)|Doldenblütler|harz|#D9B04A|MA|-|250|asantsulfid2 sotolon1 apinen1|Wuchs nur in der Kyrenaika und war sein Gewicht in Silber wert. Um 100 n. Chr. ausgestorben; den letzten Stängel soll Nero bekommen haben.|Geschmack nur aus antiken Quellen erschlossen.';

  const WUCHS = {
    k: { name: 'Kraut', tage: 2, ertrag: 5, dauer: false },
    s: { name: 'Einjährige Pflanze', tage: 3, ertrag: 6, dauer: false },
    w: { name: 'Wurzel oder Knolle', tage: 4, ertrag: 6, dauer: false },
    b: { name: 'Strauch', tage: 5, ertrag: 5, dauer: true },
    B: { name: 'Baum', tage: 7, ertrag: 6, dauer: true }
  };
  S.WUCHS = WUCHS;
  S.KLIMA = { g: 'gemäßigt', m: 'mediterran', t: 'tropisch' };
  S.TEILE = {
    samen: 'Samen', beere: 'Beeren', blatt: 'Blätter', rinde: 'Rinde und Holz', wurzel: 'Wurzeln', bluete: 'Blüten',
    frucht: 'Früchte und Schalen', schote: 'Schoten und Kapseln', harz: 'Harze', faden: 'Fäden', pulver: 'Pulver',
    pilz: 'Pilze und Flechten', salz: 'Salze', nuss: 'Nüsse und Kerne', zwiebel: 'Zwiebeln'
  };

  function lies(zeile) {
    const f = zeile.split('|');
    const aromen = {};
    f[9].split(' ').forEach(function (a) { aromen[a.slice(0, -1)] = Number(a.slice(-1)); });
    return {
      id: f[0], name: f[1], latein: f[2], familie: f[3], teil: f[4], farbe: f[5],
      regionen: f[6].split(' '),
      wuchs: f[7] === '-' ? null : f[7][0], klima: f[7] === '-' ? null : f[7][1],
      preis: Number(f[8]), aromen: aromen, text: f[10], hinweis: f[11] || ''
    };
  }

  S.GEWUERZE = {};
  ROH.split('\n').forEach(function (zeile) {
    if (!zeile.trim() || zeile[0] === '#') return;
    const g = lies(zeile);
    if (S.GEWUERZE[g.id]) throw new Error('Doppelte Gewürz-ID: ' + g.id);
    S.GEWUERZE[g.id] = g;
  });
  S.SILPHION = lies(LEGENDE);
  S.SILPHION.legende = true;
})(globalThis.Spicele = globalThis.Spicele || {});
