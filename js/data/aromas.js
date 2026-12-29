/* Spicele – Leitaromen
 *
 * Eine Zeile je Molekül:
 *   id | Name | Summenformel | Retentionsindex | Aromafamilie | Geruch bzw. Geschmack | bekannte Träger außerhalb des Gewürzregals
 *
 * Der Retentionsindex ist ein gerundeter Literaturwert für unpolare Säulen (DB-5) und bestimmt,
 * an welcher Stelle der Peak im Aromaprofil sitzt. "-" = nicht flüchtig (Scharf- und Geschmacksstoffe).
 */
(function (S) {
  'use strict';

  S.FAMILIEN = {
    zitrus:    { name: 'Zitrus',            farbe: '#E8B400', text: 'Spritzig, hell, flüchtig. Verfliegt beim Kochen zuerst, deshalb spät zugeben.' },
    blumig:    { name: 'Blumig',            farbe: '#C94F9B', text: 'Rose, Lavendel, Veilchen. Schon in kleinsten Mengen wahrnehmbar.' },
    harzig:    { name: 'Harzig & Nadelholz',farbe: '#23754A', text: 'Kiefer, Wacholder, frisches Holz. Die Terpene der Wälder.' },
    kuehl:     { name: 'Kühlend',           farbe: '#1698B0', text: 'Minze, Eukalyptus, Kampfer. Reizt die Kälterezeptoren.' },
    warm:      { name: 'Süß-warm',          farbe: '#C0561A', text: 'Nelke, Zimt, Anis, Vanille. Phenylpropanoide, die Süße vortäuschen.' },
    holzig:    { name: 'Holzig & erdig',    farbe: '#94703A', text: 'Sesquiterpene. Schwer, langsam, bleiben lange im Raum.' },
    kraut:     { name: 'Krautig & rauchig', farbe: '#66791A', text: 'Thymian, Oregano, Kümmel, Rauch. Phenole mit antiseptischer Kraft.' },
    schwefel:  { name: 'Schwefelig',        farbe: '#7355A8', text: 'Lauch, Senf, Kohl. Entsteht oft erst, wenn die Zelle verletzt wird.' },
    roest:     { name: 'Röstig & nussig',   farbe: '#5C3820', text: 'Pyrazine und Maillard-Produkte. Hitze macht sie erst möglich.' },
    gruen:     { name: 'Grün & frisch',     farbe: '#7FB519', text: 'Gras, Gurke, Sellerie, Korianderblatt. Aldehyde und Phthalide.' },
    scharf:    { name: 'Scharfstoffe',      farbe: '#D2222D', text: 'Kein Geruch, sondern ein Schmerz- oder Kribbelreiz am Trigeminusnerv.' },
    geschmack: { name: 'Geschmacksstoffe',  farbe: '#6B7C93', text: 'Sauer, süß, bitter, salzig, umami. Wirkt auf der Zunge, nicht in der Nase.' }
  };

  /* Komplementäre Familien: Paare, die sich im Gericht ausbalancieren (Kontrast). */
  S.KONTRASTE = [
    ['zitrus', 'warm', 'Säurefrische hebt schwere Süße'],
    ['zitrus', 'schwefel', 'Frische bändigt Lauch und Senf'],
    ['zitrus', 'scharf', 'Helligkeit gegen Hitze'],
    ['zitrus', 'roest', 'Spritzig gegen dunkel geröstet'],
    ['zitrus', 'holzig', 'Oben hell, unten erdig'],
    ['blumig', 'scharf', 'Duft gegen Reiz'],
    ['blumig', 'holzig', 'Blüte auf Holz, wie im Parfüm'],
    ['blumig', 'roest', 'Zart gegen kräftig'],
    ['kuehl', 'scharf', 'Kälte- gegen Hitzerezeptor'],
    ['kuehl', 'roest', 'Kühle Frische gegen Röstbitterkeit'],
    ['kuehl', 'warm', 'Kühl und wärmend zugleich'],
    ['gruen', 'roest', 'Roh gegen geröstet'],
    ['gruen', 'scharf', 'Grüne Frische löscht'],
    ['gruen', 'holzig', 'Frisches Kraut auf Erdton'],
    ['harzig', 'warm', 'Nadelwald trifft Gebäck'],
    ['harzig', 'geschmack', 'Harz braucht Säure oder Salz'],
    ['schwefel', 'warm', 'Zwiebel und Zimt, das Prinzip vieler Schmorgerichte'],
    ['schwefel', 'geschmack', 'Lauch gegen Säure und Süße'],
    ['kraut', 'geschmack', 'Phenolkräuter lieben Säure'],
    ['kraut', 'warm', 'Würzkraut gegen Süßgewürz'],
    ['scharf', 'geschmack', 'Süß und sauer puffern Schärfe'],
    ['warm', 'geschmack', 'Warme Süße gegen Säure'],
    ['roest', 'geschmack', 'Röstaroma braucht Salz oder Säure']
  ];

  const ROH = `
limonen|Limonen|C10H16|1030|zitrus|Orangenschale, frisch und spritzig|Zitronen- und Orangenschale, Grapefruit
citral|Citral (Geranial und Neral)|C10H16O|1267|zitrus|Reine Zitrone, Zitronenbonbon|Zitrone, Limette
citronellal|Citronellal|C10H18O|1152|zitrus|Zitronig-grün, leicht nach Rose|Zitroneneukalyptus
gterpinen|γ-Terpinen|C10H16|1059|zitrus|Zitrus mit krautiger, leicht bitterer Kante|Mandarine, Zitrone
octanal|Octanal|C8H16O|1003|zitrus|Orangenschale, seifig-fettig|Orange, Olivenöl
decanal|Decanal|C10H20O|1206|zitrus|Orangenschale, wachsig|Orange, Buchweizen
nootkaton|Nootkaton|C15H22O|1806|zitrus|Grapefruit, bitter-holzig|Grapefruit, Pampelmuse
valencen|Valencen|C15H24|1491|zitrus|Süße Orange, leicht holzig|Valencia-Orange
sinensal|Sinensal|C15H22O|1695|zitrus|Intensive Orange|Blutorange, Mandarine
linalool|Linalool|C10H18O|1099|blumig|Maiglöckchen, Bergamotte, sanft zitrisch|Aprikose, Heidelbeere, Muskateller-Traube
linalylacetat|Linalylacetat|C12H20O2|1257|blumig|Lavendel, Bergamotte, süß-fruchtig|Bergamotte, Earl Grey
geraniol|Geraniol|C10H18O|1253|blumig|Rosengeranie|Rose, Litschi, Pfirsich
nerol|Nerol und Nerylacetat|C10H18O|1229|blumig|Frische Rose, Orangenblüte|Bitterorange, Gewürztraminer
geranylacetat|Geranylacetat|C12H20O2|1381|blumig|Fruchtige Rose, Lavendel|Karotte, Zitronengras
citronellol|Citronellol|C10H20O|1225|blumig|Rosenblatt|Rose, Hopfen
rosenoxid|Rosenoxid|C10H18O|1110|blumig|Metallisch-grüne Rose, Litschi|Litschi, Gewürztraminer
phenylethanol|2-Phenylethanol|C8H10O|1114|blumig|Rose, Honig|Honig, Brotkruste, Bier
pemethylether|2-Phenylethylmethylether|C9H12O|1080|blumig|Pandanblüte, Hyazinthe|Pandanblüten-Wasser
ionon|β-Ionon|C13H20O|1486|blumig|Veilchen, Himbeere|Himbeere, Karotte, Tomate
damascenon|β-Damascenon|C13H18O|1384|blumig|Rose, Bratapfel, Honig|Apfel, Rotwein, Schwarztee
nerolidol|Nerolidol|C15H26O|1564|blumig|Holzige Blüte, Orangenblüte|Oolong-Tee, Erdbeere
terpineol|α-Terpineol und Terpinylacetat|C10H18O|1190|blumig|Flieder|Heidelbeere, Limettensirup
benzylacetat|Benzylacetat|C9H10O2|1164|blumig|Jasmin, Birne|Apfel, Birne
jasmon|cis-Jasmon|C11H16O|1394|blumig|Jasminblüte, Sellerie|Grüner Tee
indol|Indol|C8H7N|1291|blumig|Verdünnt Jasmin, konzentriert animalisch|Blumenkohl, Jasmintee
iron|α-Iron|C14H22O|1520|blumig|Veilchenwurzel, pudrig|Himbeere
manthranilat|Methylanthranilat|C8H9NO2|1337|blumig|Traube, Mandarine|Concord-Traube, Walderdbeere
bisabolol|α-Bisabolol|C15H26O|1685|blumig|Kamille, weich und warm|Kamillentee
ambrettolid|Ambrettolid|C16H28O2|1950|blumig|Moschus, pudrig|Moschusduft in Parfüms
decalacton|γ-Decalacton|C10H18O2|1470|blumig|Reifer Pfirsich|Pfirsich, Aprikose
nepetalacton|Nepetalacton|C10H14O2|1360|blumig|Süß-krautig, berauscht Katzen|Katzenminzentee
apinen|α-Pinen|C10H16|937|harzig|Kiefernnadel, Terpentin|Gin, Pinienkerne
bpinen|β-Pinen|C10H16|979|harzig|Holz, Kiefer, grün|Gin, Limette
sabinen|Sabinen|C10H16|975|harzig|Warm-holzig, pfeffrig|Karotte
myrcen|β-Myrcen|C10H16|991|harzig|Balsamisch, Hopfen, reife Mango|Mango, Bier
phellandren|Phellandren|C10H16|1005|harzig|Minzig-harzig, pfeffrig|Karottengrün
caren|δ-3-Caren|C10H16|1011|harzig|Süßes Harz, Mangoschale|Mango, Zypresse
terpinolen|Terpinolen|C10H16|1088|harzig|Holzig-süß, Nadelwald|Pastinake, Apfel
terpinen4ol|Terpinen-4-ol und Sabinenhydrat|C10H18O|1177|harzig|Erdig-pfeffrig, Teebaum|Teebaumöl
bornylacetat|Bornylacetat|C12H20O2|1285|harzig|Tannennadel, Badezusatz|Fichtensprossen-Sirup
camphen|Camphen|C10H16|952|harzig|Kampfrig, feuchter Wald|Nadelhölzer
cineol|1,8-Cineol (Eukalyptol)|C10H18O|1032|kuehl|Eukalyptus, kühlend|Eukalyptusbonbon
menthol|Menthol|C10H20O|1173|kuehl|Kühl, Pfefferminze|Kaugummi, Minztee
menthon|Menthon|C10H18O|1154|kuehl|Minze, trocken|Minztee
campher|Campher|C10H16O|1146|kuehl|Medizinisch, durchdringend|Erkältungsbalsam
rcarvon|(R)-Carvon|C10H14O|1242|kuehl|Grüne Minze. Spiegelbild des Kümmel-Carvons|Spearmint-Kaugummi
borneol|Borneol|C10H18O|1167|kuehl|Kampfer mit Erde|Heilpflanzen, Harz
fenchon|Fenchon|C10H16O|1087|kuehl|Kampfer, bitter-süß|Absinth
pulegon|Pulegon|C10H16O|1237|kuehl|Scharfe Minze, Poleiminze|Heidelbeere (Spuren)
pinocamphon|Isopinocamphon|C10H16O|1173|kuehl|Kampfer, Zeder|Kräuterlikör
thujon|Thujon|C10H16O|1105|kuehl|Kühl-herb, Salbei|Absinth, Wermutwein
piperiton|Piperiton|C10H16O|1253|kuehl|Minzig-kampfrig|Minzöle
msalicylat|Methylsalicylat|C8H8O3|1192|kuehl|Wintergrün, Kaugummi, Sportsalbe|Root Beer, Wintergrün-Kaugummi
verbenon|Verbenon|C10H14O|1205|kuehl|Rosmarin, kampfrig-frisch|Weihrauch
umbellulon|Umbellulon|C10H14O|1171|kuehl|Stechend-kühl, reizt die Nase|nur im Kalifornischen Lorbeer prägend
eugenol|Eugenol|C10H12O2|1357|warm|Gewürznelke, warm, leicht betäubend|Zahnarztpraxis, Banane (Spuren), im Barrique gereifter Wein
eugenylacetat|Eugenylacetat|C12H14O3|1524|warm|Milde Nelke, fruchtig|Nelkenöl
zimtaldehyd|Zimtaldehyd|C9H8O|1270|warm|Zimtstange, süß-brennend|Zimtgebäck, Cola
zimtacetat|Cinnamylacetat|C11H12O2|1446|warm|Süß-balsamischer Zimt|Zimtgebäck
anethol|trans-Anethol|C10H12O|1285|warm|Anis, Lakritz, 13-mal süßer als Zucker|Ouzo, Pastis, Fenchelknolle
estragol|Estragol (Methylchavicol)|C10H12O|1196|warm|Estragon, süßer Anis|Apfel (Spuren), Sauce béarnaise
meugenol|Methyleugenol|C11H14O2|1403|warm|Nelke, erdig-krautig|Banane (Spuren)
myristicin|Myristicin|C11H12O3|1520|warm|Muskat, warm-holzig|Pastinake, Karotte
safrol|Safrol|C10H10O2|1287|warm|Süßes Holz, Root Beer|Historisches Root Beer
elemicin|Elemicin|C12H16O3|1557|warm|Würzig-blumig, Muskat|Karotte (Spuren)
apiol|Apiol|C12H14O4|1682|warm|Petersiliensamen|Petersilienwurzel
dillapiol|Dillapiol|C12H14O4|1622|warm|Dill, warm-würzig|Dillblüte
vanillin|Vanillin|C8H8O3|1403|warm|Vanille, cremig-süß|Schokolade, im Eichenfass gereifter Whisky
cumarin|Cumarin|C9H6O2|1434|warm|Frisches Heu, Marzipan|Trocknendes Heu, Maibowle
anisaldehyd|Anisaldehyd|C8H8O2|1252|warm|Weißdorn, süßer Anis|Vanilleeis, Cranberry
mcinnamat|Methylcinnamat|C10H10O2|1378|warm|Erdbeere mit Zimt|Erdbeere, Pflaume
epmc|Ethyl-p-methoxycinnamat|C12H14O3|1760|warm|Kampfrig-süß, Gewürzkammer|nur in Gewürzlilien prägend
piperonal|Piperonal (Heliotropin)|C8H6O3|1333|warm|Vanille, Marzipan, Heliotrop|Vanilleeis, Melone
asaron|β-Asaron|C12H16O3|1617|warm|Holzig-süß, Magenbitter|Kräuterbitter
safranal|Safranal|C10H14O|1201|warm|Safran, Heu, Honig|Grapefruit (Spuren), Tee
chavicol|Chavicol|C9H10O|1250|warm|Phenolisch, Betelblatt|Bay-Rum-Rasierwasser
massoia|Massoialacton|C10H16O2|1475|warm|Kokos, cremig|Kokosmilch, reifer Rotwein
caryophyllen|β-Caryophyllen|C15H24|1418|holzig|Trockenes Holz, pfeffrig|Hopfen, Hanf
humulen|α-Humulen|C15H24|1452|holzig|Hopfen, erdig-holzig|Bier
caryoxid|Caryophyllenoxid|C15H24O|1581|holzig|Holzig, trocken|Hanf
zingiberen|α-Zingiberen|C15H24|1495|holzig|Ingwer, warm-holzig|Ginger Ale
curcumen|ar-Curcumen|C15H22|1483|holzig|Kurkuma, krautig-holzig|Ginger Beer
turmeron|ar-Turmeron|C15H20O|1664|holzig|Kurkuma, erdig-bitter|Currypulver
cuminal|Cuminaldehyd|C10H12O|1239|holzig|Kreuzkümmel, warm, leicht schweißig|Chili con Carne, Falafel
rotundon|Rotundon|C15H22O|1705|holzig|Schwarzer Pfeffer, in Spuren wirksam|Syrah, Grüner Veltliner
germacren|Germacren D|C15H24|1480|holzig|Holzig-würzig, grün|Holunder, Hopfen
selinen|β-Selinen|C15H24|1486|holzig|Sellerieknolle, krautig|Knollensellerie
bisabolen|β-Bisabolen|C15H24|1509|holzig|Balsamisch, warm|Zitrone, Bergamotte
geosmin|Geosmin|C12H22O|1405|holzig|Regen auf trockener Erde|Rote Bete, Karpfen
cadinen|δ-Cadinen|C15H24|1524|holzig|Trockenes Holz, Kräuter|Hopfen
patchoulol|Patchoulialkohol|C15H26O|1660|holzig|Patchouli, feuchte Erde|Räucherwerk
xanthorrhizol|Xanthorrhizol|C15H22O|1751|holzig|Erdig-bitter, kurkumaartig|Jamu-Getränke
curzerenon|Curzerenon und Furanodien|C15H18O2|1605|holzig|Harzig-bitter, Myrrhe|Kräuterbitter
valeranon|Valeranon (Jatamanson)|C15H26O|1675|holzig|Moschus, Baldrian, Erde|Räucherwerk
costus|Dehydrocostuslacton|C15H18O2|2000|holzig|Altes Holz, Iris, nasses Haar|Räucherwerk
chamazulen|Chamazulen|C14H16|1730|holzig|Süßes Heu. Färbt das Öl tiefblau|Kamillenöl
santalol|α-Santalol|C15H24O|1675|holzig|Cremiges Sandelholz|Räucherstäbchen
vetivon|β-Vetivon|C15H22O|1823|holzig|Erdig-rauchige Wurzel|Khus-Sirup
evernyl|Methyl-β-orcincarboxylat|C10H12O4|1700|holzig|Eichenmoos, Waldboden|Chypre-Parfüms
octenol|1-Octen-3-ol|C8H16O|980|holzig|Frischer Pilz|Champignon, Camembert
isovalerian|Isovaleriansäure|C5H10O2|860|holzig|Käsig, alter Hopfen|Reifer Käse
thymol|Thymol|C10H14O|1291|kraut|Thymian, medizinisch-warm|Mundwasser, Thymianhonig
carvacrol|Carvacrol|C10H14O|1300|kraut|Oregano, Pizza|Pizza
cymen|p-Cymen|C10H14|1025|kraut|Trocken-krautig, leicht zitrisch|Karotte, Orangensaft
thymochinon|Thymochinon|C10H12O2|1250|kraut|Schwarzkümmel, scharf-krautig|Fladenbrot
scarvon|(S)-Carvon|C10H14O|1243|kraut|Kümmel, Roggenbrot. Spiegelbild des Minz-Carvons|Roggenbrot, Aquavit
ascaridol|Ascaridol|C10H16O2|1237|kraut|Petroleum, Zitrus, medizinisch|Schwarze Bohnen mit Epazote
guajacol|Guajacol|C7H8O2|1090|kraut|Holzrauch, Speck|Räucherspeck, Islay-Whisky, Kaffee
syringol|Syringol|C8H10O3|1353|kraut|Süßer Buchenrauch|Räucherlachs, Schinken
allicin|Allicin|C6H10OS2|1210|schwefel|Frisch zerdrückter Knoblauch|Aioli
dads|Diallyldisulfid|C6H10S2|1080|schwefel|Gekochter Knoblauch|Knoblauchbrot
dmts|Dimethyltrisulfid|C2H6S3|970|schwefel|Kohl, Lauch, Fleischbrühe|Brokkoli, Käse, Sojasauce
dpds|Dipropyldisulfid|C6H14S2|1105|schwefel|Gekochte Zwiebel|Zwiebelsuppe
propanthial|Propanthial-S-oxid|C3H6OS|790|schwefel|Zwiebel, treibt Tränen|Rohe Zwiebel
asantsulfid|2-Butyl-1-propenyldisulfid|C7H14S2|1175|schwefel|Lauch und Schwefel, nach Erhitzen Zwiebel|nur im Asant prägend
lenthionin|Lenthionin|C2H4S5|1270|schwefel|Shiitake, schwefelig-pilzig|Dashi aus Shiitake
dithiapentan|2,4-Dithiapentan|C3H8S2|890|schwefel|Weiße Trüffel|Trüffelöl
mercaptomenthon|8-Mercapto-p-menthan-3-on|C10H18OS|1350|schwefel|Schwarze Johannisbeere, Cassis|Cassis, Sauvignon Blanc
h2s|Schwefelwasserstoff|H2S|700|schwefel|Gekochtes Ei|Hartgekochtes Ei
aitc|Allylisothiocyanat|C4H5NS|885|schwefel|Senf, steigt in die Nase|Rettich, Senf, Kohl
butenylitc|3-Butenylisothiocyanat|C5H7NS|980|schwefel|Milder Senf, kohlig|Raps, Chinakohl
butylitc|sec-Butylisothiocyanat|C5H9NS|935|schwefel|Grün, stechend, Löffelkraut|Wildkohl
benzylitc|Benzylisothiocyanat|C8H7NS|1360|schwefel|Kresse|Papayakerne
phenethylitc|2-Phenylethylisothiocyanat|C9H9NS|1465|schwefel|Brunnenkresse, Radieschen|Radieschen, Steckrübe
hbitc|p-Hydroxybenzylisothiocyanat|C8H7NOS|-|schwefel|Scharf auf der Zunge, fast geruchlos|Amerikanischer Senf
msitc|6-MSITC|C8H15NOS2|-|schwefel|Frisch-grüne Wasabischärfe|Echter Wasabi
mitc|Methylisothiocyanat|C2H3NS|740|schwefel|Kapern, stechend|Kapernlake
erucin|Erucin|C6H11NS2|1430|schwefel|Rucola, Radieschen|Rucolasalat
pyrazin|Alkylpyrazine|C7H10N2|1002|roest|Geröstete Nuss, Kakao|Kaffee, Kakao, Erdnuss, Brotkruste
acetylpyrrolin|2-Acetyl-1-pyrrolin|C6H9NO|922|roest|Popcorn, Duftreis|Basmati- und Jasminreis, Weißbrotkruste
furfurylthiol|2-Furfurylthiol|C5H6OS|912|roest|Röstkaffee, geröstetes Sesamöl|Kaffee, gegrilltes Fleisch
sotolon|Sotolon|C6H8O3|1110|roest|Tief dosiert Ahornsirup, hoch dosiert Curry|Ahornsirup, Sherry, Vin Jaune
maltol|Maltol|C6H6O3|1112|roest|Karamell, Zuckerwatte|Malz, Zuckerwatte
furaneol|Furaneol|C6H8O3|1060|roest|Erdbeere, Karamell|Erdbeere, Ananas, Tomate
benzaldehyd|Benzaldehyd|C7H6O|962|roest|Bittermandel, Marzipan|Kirsche, Amaretto
methylbutanal|3-Methylbutanal|C5H10O|650|roest|Malz, dunkle Schokolade|Kakao, Brot, Trockenfrüchte
hexenol|(Z)-3-Hexenol|C6H12O|857|gruen|Frisch gemähtes Gras|Grüner Tee, Tomatenblatt
hexanal|Hexanal|C6H12O|800|gruen|Grüner Apfel, Nussöl|Apfel, Haferflocken
nonadienal|(E,Z)-2,6-Nonadienal|C9H14O|1155|gruen|Salatgurke|Gurke, frischer Fisch
decenal|(E)-2-Decenal|C10H18O|1263|gruen|Korianderblatt, für manche seifig|Seifige Note im Korianderstreit
dodecenal|(E)-2-Dodecenal|C12H22O|1467|gruen|Kräftiger, wachsiger Koriander|Pho-Beilagen
sedanolid|Sedanolid|C12H18O2|1722|gruen|Sellerie, Brühe|Staudensellerie
butylphthalid|3-n-Butylphthalid|C12H14O2|1656|gruen|Sellerie, Maggi-Note|Staudensellerie, Brühwürfel
ligustilid|(Z)-Ligustilid|C12H14O2|1735|gruen|Liebstöckel, Brühe|Kräuterbrühe
menthatrien|p-Mentha-1,3,8-trien|C10H14|1110|gruen|Frische Petersilie|Tabouleh
dillether|Dillether|C10H16O|1186|gruen|Frischer Dill|Gravad Lachs, Gewürzgurke
perillaldehyd|Perillaldehyd|C10H14O|1272|gruen|Shiso, zitrisch-würzig|Sushi-Beilage, Umeboshi
perillaketon|Perillaketon|C10H14O2|1250|gruen|Krautig, koreanische Perilla|Ssam-Blätter
elsholtzia|Elsholtziaketon|C10H14O2|1200|gruen|Krautig, minzig-zitronig|Vietnamesischer Kräuterteller
undecanon|2-Undecanon|C11H22O|1294|gruen|Raute, fettig-grün, fischig|Grappa alla Ruta
ibmp|2-Isobutyl-3-methoxypyrazin|C9H14N2O|1180|gruen|Grüne Paprikaschote, ab Billionstel-Anteilen riechbar|Paprika, Cabernet Sauvignon, Erbse
ocimen|β-Ocimen|C10H16|1048|gruen|Süß-krautig, grün|Mango, Basilikum
tagetenon|Tagetenon (Ocimenon)|C10H14O|1230|gruen|Tagetes, reifer Apfel und Kraut|Ají de Huacatay
octylacetat|Octylacetat und Hexylbutyrat|C10H20O2|1211|gruen|Fruchtig-grün, Orange|Orange, Bohnengerichte mit Golpar
capsaicin|Capsaicin|C18H27NO3|-|scharf|Heiß, aktiviert den Hitzerezeptor TRPV1|Chilischoten
piperin|Piperin|C17H19NO3|-|scharf|Beißend, warm|Pfeffer
gingerol|6-Gingerol|C17H26O4|-|scharf|Frisch-scharf, saftig|Frischer Ingwer
shogaol|6-Shogaol|C17H24O3|-|scharf|Doppelt so scharf wie Gingerol, entsteht beim Trocknen|Ingwerpulver, Lebkuchen
paradol|6-Paradol|C17H26O3|-|scharf|Pfeffrig-warm|Paradieskörner im Gin
sanshool|Hydroxy-α-Sanshool|C16H25NO2|-|scharf|Kribbelt und betäubt, wie Strom auf der Zunge|Mapo Tofu
spilanthol|Spilanthol|C14H23NO|-|scharf|Prickelt, lässt Speichel fließen|Tacacá
pellitorin|Pellitorin|C14H25NO|-|scharf|Warm-prickelnd|Bertramwurzel
polygodial|Polygodial|C15H22O2|-|scharf|Erst süß, dann beißend-pfeffrig|Wasserpfeffer-Sauce zu Süßwasserfisch
galangal|1'-Acetoxychavicolacetat|C13H14O4|-|scharf|Scharf, medizinisch-hell|Tom Kha Gai
zitronensaeure|Zitronensäure|C6H8O7|-|geschmack|Klar sauer|Zitrone
aepfelsaeure|Äpfelsäure|C4H6O5|-|geschmack|Weich sauer|Grüner Apfel
weinsaeure|Weinsäure|C4H6O6|-|geschmack|Kantig sauer|Trauben, Wein
hcs|Hydroxyzitronensäure|C6H8O8|-|geschmack|Fruchtig sauer|Südindischer Fischcurry
oxalsaeure|Oxalsäure|C2H2O4|-|geschmack|Sauer, stumpf an den Zähnen|Rhabarber
glycyrrhizin|Glycyrrhizin|C42H62O16|-|geschmack|Lakritzsüß, 50-mal süßer als Zucker|Lakritz
steviosid|Steviosid|C38H60O18|-|geschmack|Sehr süß, leicht bitter|Steviasüße
hernandulcin|Hernandulcin|C15H24O2|-|geschmack|Etwa 1000-mal süßer als Zucker|Aztekisches Süßkraut
picrocrocin|Picrocrocin|C16H26O7|-|geschmack|Feinbitter, Vorstufe des Safranals|Risotto alla milanese
gerbstoff|Gerbstoffe (Tannine)|C76H52O46|-|geschmack|Zieht den Mund zusammen|Schwarztee, Rotwein
bitter|Bitterstoffe (Amara)|–|-|geschmack|Bitter, regt die Verdauung an|Chicorée, Kräuterbitter
absinthin|Absinthin|C30H40O6|-|geschmack|Extrem bitter|Absinth, Wermutwein
amarogentin|Amarogentin|C29H30O13|-|geschmack|Bitterster bekannter Naturstoff|Enzianschnaps
quassin|Quassin|C22H28O6|-|geschmack|Sauber bitter|Bitterliköre
nacl|Natriumchlorid|NaCl|-|geschmack|Salzig|Meerwasser, Brot
glutamat|Glutaminsäure|C5H9NO4|-|geschmack|Umami, fleischig-rund|Parmesan, Tomate, Sojasauce
`;

  S.AROMEN = {};
  ROH.trim().split('\n').forEach(function (zeile) {
    const f = zeile.split('|');
    S.AROMEN[f[0]] = {
      id: f[0], name: f[1], formel: f[2],
      ri: f[3] === '-' ? null : Number(f[3]),
      familie: f[4], geruch: f[5], traeger: f[6]
    };
  });
})(globalThis.Spicele = globalThis.Spicele || {});
