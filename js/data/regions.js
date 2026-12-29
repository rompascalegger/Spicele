/* Spicele – Regionen der Weltreise
 * Eine Zeile je Region:
 *   Kürzel | Region | Stadt | Breite | Länge | Kontinent | Klima | Lieblingsfamilien der Gäste | Händler | Fundorte (;-getrennt) | Text
 */
(function (S) {
  'use strict';
  const ROH = `
HH|Mitteleuropa|Hamburg|53.55|9.99|Europa|g|kraut gruen holzig|Kontor Petersen in der Speicherstadt|Auwald an der Elbe;Klostergarten;Wochenmarkt am Goldbekufer|Deine Heimat. In der Speicherstadt lagert seit 1888 ein großer Teil der Gewürze Europas.
NO|Nordeuropa|Bergen|60.39|5.32|Europa|g|harzig gruen warm|Ingrid am Hansekai Bryggen|Fjordufer;Hochmoor;Birkenwald|Dill, Wacholder und Kardamom: Seefahrer brachten das Fernweh ins Gebäck.
MM|Mittelmeer|Palermo|38.12|13.36|Europa|m|kraut zitrus kuehl|Spezieria Vucciria|Macchia am Berghang;Zitronenhain;Mercato di Ballarò|Die Macchia ist ein einziger Kräutergarten. Sizilien fügte Safran, Sumach und Zitrus der Araber hinzu.
KA|Kaukasus und Osteuropa|Tiflis|41.72|44.79|Europa|g|gruen roest warm|Ninos Stand am Deserter-Basar|Bergwiese im Kaukasus;Walnussgarten;Deserter-Basar|Georgien kocht mit Kräutern wie andere mit Gemüse und mit Walnüssen wie andere mit Sahne.
TR|Anatolien und Levante|Istanbul|41.01|28.98|Asien|m|kraut geschmack holzig|Mısır Çarşısı, Laden 41|Ägyptischer Basar;Olivenhain;Felder bei Gaziantep|Der Ägyptische Basar wurde 1664 mit den Zöllen auf Kairoer Gewürze gebaut.
MA|Maghreb|Marrakesch|31.63|-8.00|Afrika|m|blumig holzig warm|Attarin im Souk Rahba Kedima|Souk der Gewürzhändler;Oase im Drâatal;Hoher Atlas|Hier heißt die Hausmischung Ras el-Hanout, das Beste des Ladens.
AR|Arabische Halbinsel|Maskat|23.59|58.41|Asien|m|warm geschmack harzig|Haus der Dhaus im Souk Muttrah|Souk Muttrah;Weihrauchtal im Dhofar;Dattelgarten|Von hier fuhren Dhaus mit dem Monsun nach Indien. Weihrauch war schwerer zu bekommen als Gold.
IR|Persien und Zentralasien|Isfahan|32.65|51.67|Asien|m|blumig geschmack gruen|Karawanserei am Naqsch-e Dschahan|Safranfeld im Morgengrauen;Zagrosgebirge;Basar-e Bozorg|Säure, Blüten und Safran: die eleganteste Küche der Seidenstraße.
ET|Horn von Afrika|Addis Abeba|9.03|38.74|Afrika|t|scharf kuehl roest|Merkato, Reihe der Berbere-Frauen|Hochland von Kaffa;Merkato;Kirchenwald am Tanasee|Kaffee, Korarima und Berbere. Der Merkato gilt als größter Freiluftmarkt Afrikas.
ZA|Ostafrika|Sansibar-Stadt|-6.16|39.19|Afrika|t|warm scharf zitrus|Nelkenspeicher in Stone Town|Nelkenplantage;Darajani-Markt;Dhau-Hafen|Die Nelkeninsel lieferte zeitweise 90 Prozent der Weltproduktion.
WA|Westafrika|Accra|5.60|-0.19|Afrika|t|scharf roest schwefel|Makola Market, Block C|Makola Market;Regenwald der Ashanti;Savanne im Norden|Paradieskörner, Dawadawa und Selimskörner: Umami und Pfeffer aus eigenem Garten.
SA|Südliches Afrika|Kapstadt|-33.92|18.42|Afrika|m|warm scharf blumig|Atlas Trading in Bo-Kaap|Fynbos am Tafelberg;Bo-Kaap;Küste bei Hermanus|Kapmalaiische Küche mischt Java, Indien und Fynbos.
MG|Madagaskar und Maskarenen|Antananarivo|-18.88|47.51|Afrika|t|warm harzig zitrus|Vanillehaus am Analakely|Regenwald von Masoala;Vanillegarten in Sava;Markt Analakely|Acht von zehn Vanilleschoten der Welt wachsen hier. Der wilde Pfeffer hängt in den Baumkronen.
NI|Nordindien und Himalaya|Delhi|28.61|77.21|Asien|m|warm holzig roest|Khari Baoli, Gasse der Großhändler|Khari Baoli;Terrassen im Himalaya;Feld in Rajasthan|Khari Baoli ist der größte Gewürzmarkt Asiens. Man hustet, sobald man ihn betritt.
SI|Südindien und Sri Lanka|Kochi|9.93|76.27|Asien|t|roest zitrus holzig|Pepper Exchange in Mattancherry|Kardamomhügel;Zimtgarten auf Ceylon;Backwaters|Die Malabarküste, das Ziel von Vasco da Gama. Pfeffer war hier Währung.
CN|China|Chengdu|30.57|104.07|Asien|g|scharf warm schwefel|Teehaus-Kontor in der Wuhou-Straße|Bergwald von Emei;Gewürzmarkt Wukuaishi;Teegarten|Chengdu kocht málà: betäubend und scharf zugleich.
JP|Japan und Korea|Kyoto|35.01|135.77|Asien|g|gruen geschmack zitrus|Shichimiya am Sannenzaka|Wasabi-Bach in den Bergen;Nishiki-Markt;Kiefernwald|Hier würzt man nicht über, sondern unter: ein Blatt Shiso, ein Hauch Yuzu, viel Umami.
TH|Festland-Südostasien|Bangkok|13.76|100.50|Asien|t|zitrus gruen scharf|Tante Mali am Pak Khlong Talat|Schwimmender Markt;Dschungel bei Chiang Mai;Reisfeldrand|Sauer, scharf, salzig, süß, alles in einem Bissen und immer mit frischen Kräutern.
ID|Indonesien und Molukken|Banda Neira|-4.52|129.90|Asien|t|warm zitrus holzig|Perkenier-Haus auf Banda|Muskathain;Nelkenwald auf Ternate;Pasar im Hafen|Die Gewürzinseln. Bis ins 18. Jahrhundert wuchsen Muskat und Nelke nirgendwo sonst.
AU|Australien und Ozeanien|Sydney|-33.87|151.21|Ozeanien|m|zitrus roest kuehl|Bush Food Store in Redfern|Regenwald in Queensland;Rotes Zentrum;Eukalyptuswald|Bush Food: Aborigines nutzen diese Gewürze seit Jahrtausenden, die Spitzenküche erst seit Kurzem.
MX|Mexiko und Mittelamerika|Oaxaca|17.07|-96.72|Amerika|t|scharf roest gruen|Mercado 20 de Noviembre|Mercado 20 de Noviembre;Nebelwald der Sierra Norte;Milpa-Feld|Vanille, Kakao und Chili kommen von hier. In Oaxaca kennt man sieben Moles.
KB|Karibik|St. George’s|12.05|-61.75|Amerika|t|scharf warm kraut|Market Square, Stand der Spice Ladies|Muskatplantage;Strandwald;Market Square|Grenada trägt die Muskatnuss auf seiner Flagge.
SD|Südamerika|Lima|-12.05|-77.04|Amerika|t|scharf geschmack gruen|Mercado de Surquillo|Andenterrassen;Amazonasufer;Mercado de Surquillo|Von der Tonkabohne am Orinoco bis zum Huacatay der Anden.
US|Nordamerika|New Orleans|29.95|-90.07|Amerika|g|kraut scharf roest|French Market am Mississippi|Appalachenwald;Bayou;French Market|Choctaw, Franzosen, Westafrikaner und Spanier kochten hier in einen Topf.
`;
  S.REGIONEN = {};
  ROH.trim().split('\n').forEach(function (z) {
    const f = z.split('|');
    S.REGIONEN[f[0]] = {
      id: f[0], name: f[1], stadt: f[2], lat: Number(f[3]), lon: Number(f[4]), kontinent: f[5], klima: f[6],
      vorliebe: f[7].split(' '), haendler: f[8], orte: f[9].split(';'), text: f[10]
    };
  });
  S.HEIMAT = 'HH';
})(globalThis.Spicele = globalThis.Spicele || {});
