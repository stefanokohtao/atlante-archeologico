# Licenze dell'Atlante Archeologico

Le fonti usate dall'Atlante, la loro licenza e cosa la licenza chiede in cambio. Le licenze sono quelle lette sulle
pagine ufficiali delle fonti e scritte anche nei programmi di `strumenti/`, che preparano i dati.
Ogni fonte nuova si aggiunge qui (comandamento 7 del metodo degli atlanti).
La colonna «Uso commerciale» (sì, no, da chiedere) serve se un giorno l'Atlante si vende (`FASE-FINALE.md` del metodo):
«da chiedere» vuol dire che la licenza o le condizioni del servizio non lo dicono chiaramente. La controlla `prove/prova_licenze.py`.

## Programmi e caratteri inclusi

| Che cosa | Licenza | Obbligo | Uso commerciale |
|---|---|---|---|
| MapLibre GL JS (`lib/maplibre-gl.*`) | BSD-3-Clause | testo in `lib/LICENZA-maplibre.txt` | sì |
| mapbox-gl-rtl-text (`lib/mapbox-gl-rtl-text.js`) | BSD-2-Clause | testo in `lib/LICENZA-rtl-text.txt` | sì |
| maplibre-gl-complex-text di Oliver Wipfli (dentro `lib/scritture.js`, insieme a mapbox-gl-rtl-text) | MIT | testo in `lib/LICENZA-complex-text.txt` | sì |
| Caratteri Noto Sans (Devanagari, Bengali, Gurmukhi, Gujarati, Oriya, Tamil, Telugu, Kannada, Malayalam, Myanmar, Khmer): glifi composti `lib/glifi/*.pbf` da wipfli/pgf-glyph-ranges, NotoSansMultiscript-Regular-v1 | SIL OFL 1.1 | testo in `lib/glifi/LICENZA-Noto.txt` | sì |
| Cinzel (`lib/caratteri/Cinzel.ttf`), titoli | SIL OFL 1.1 | testo in `lib/caratteri/LICENZA-Cinzel.txt` | sì |
| Marcellus di Astigmatic (`lib/caratteri/Marcellus.ttf`), menu e bottoni; copiato così com'è dal Metodo Atlanti (`caratteri/archeologico/`), mai modificato (nome riservato) | SIL OFL 1.1 | testo in `lib/caratteri/LICENZA-Marcellus.txt` | sì |
| Bandierine (`lib/bandiere/`, flag-icons) | MIT | testo in `lib/bandiere/LICENZA-flag-icons.txt` | sì |

## Mappa

| Che cosa | Licenza | Obbligo | Uso commerciale |
|---|---|---|---|
| OpenStreetMap via OpenFreeMap (nomi, confini di oggi, fiumi) | ODbL | citare OpenStreetMap sulla mappa (fatto) | sì |
| OpenStreetMap via Overpass (siti minori della zona, chiesti solo con la mappa molto vicina; quattro server pubblici provati uno dopo l'altro) | ODbL | citare OpenStreetMap (fatto, anche in «Fonti e licenze» dal 31/12/2026: prima la riga non lo diceva) | sì |
| Nominatim (ricerca dei luoghi, servizio di OpenStreetMap) | ODbL; [regole d'uso](https://operations.osmfoundation.org/policies/nominatim/) (rilette il 31/12/2026) | citare OpenStreetMap (fatto); solo su richiesta della persona (Invio o la riga «Cerca … nel mondo»), mai mentre scrive (fatto il 31/12/2026: prima `ricerca.js` cercava da solo 0,7 s dopo l'ultima lettera, vietato come «auto-complete search»); al massimo 1 richiesta al secondo; per un'app venduta serve un servizio proprio o a pagamento | da chiedere |
| EOxCloudless (Sentinel-2 cloudless di EOX), livello `s2cloudless_3857` | CC BY 4.0 per l'annata 2016, quella che usiamo; dal 2018 in poi solo non commerciali ([regole](https://cloudless.eox.at/license-non-commercial), lette il 31/12/2026); il servizio di tessere di EOX ha condizioni proprie | sulla mappa, parola per parola: «EOxCloudless by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2016)» (fatto il 31/12/2026; prima era accorciata e diceva 2016–2017); anche dentro le immagini che mostrano il satellite; per vendere va chiesto per le tessere | da chiedere |
| Immagini ravvicinate Esri, Maxar, Earthstar Geographics | condizioni d'uso Esri | citare sulla mappa (fatto); per un uso commerciale Esri chiede un account ArcGIS | da chiedere |
| Rilievi: Mapzen / AWS Terrain Tiles | fonti aperte varie, elencate da Mapzen | citare sulla mappa (fatto) | sì |

## Dati dei siti

| Che cosa | Licenza | Obbligo | Uso commerciale |
|---|---|---|---|
| Wikidata (elenco dei siti, tipi, date, collegamenti, reperti, modelli 3D, nomi tradotti) | CC0 | nessuno; lo citiamo lo stesso | sì |
| Wikipedia (testi delle schede) | CC BY-SA 4.0 | autore = Wikipedia, link alla pagina in ogni scheda (fatto) | sì |
| Wikipedia, per «Qui e adesso» (`dati/adesso.json`: luce di solstizi ed equinozi, 56 luoghi, con la frase della voce in «cita») e «Percorsi guidati» (`dati/percorsi.json`: 4 percorsi, testi scritti con l'IA dai fatti della voce), 26/12/2026 | CC BY-SA 4.0 | link alla voce in ogni riga (fatto) | sì |
| Viquipèdia (Wikipedia in catalano): inizio delle voci per i luoghi con la scheda da un'altra Wikipedia, solo per chi legge in catalano (`strumenti/viquipedia.py`, 25/12/2026 per i Països Catalans, dal 29/12/2026 per tutti) | CC BY-SA 4.0 | «Inici de l'article de la Viquipèdia (llicència CC BY-SA 4.0)» e link alla voce sotto il testo (fatto) | sì |
| Wikimedia Commons (foto, file 3D) | la licenza di ogni file | autore e licenza sulla pagina del file, raggiungibile da ogni foto (fatto) | sì |
| Pleiades (luoghi antichi fuori dall'Europa, descrizioni, nomi antichi, periodi) | CC BY 3.0 | citare Pleiades e gli autori: in ogni scheda (fatto); nel gioco «Come si chiamava?» ogni risposta dice «Nome antico secondo Pleiades» (dal 25/12/2026, `dati/nomi_antichi.json`) | sì |
| Digital Atlas of the Roman Empire (posizioni e periodi) | CC BY-SA | citare nella scheda (fatto) | sì |
| Mérimée, Ministère de la Culture (Francia) | Licence Ouverte 2.0 | citare la fonte (fatto) | sì |
| Geoportale Nazionale per l'Archeologia, Ministero della Cultura (Italia) | CC BY 4.0 | citare la fonte e il codice della scheda (fatto) | sì |
| Archivio aperto UNESCO (data.unesco.org) | condizioni del portale | citare la fonte (fatto) | da chiedere |
| Crossref, con i dati di Retraction Watch (`strumenti/scoperte_recenti.py ritiri`, dal 29/12/2026: studi delle «Scoperte recenti» ritirati o corretti) | metadati di Crossref aperti (CC0); i dati di Retraction Watch, ora in Crossref, vanno citati | Retraction Watch e Crossref citati in «Fonti e licenze» (fatto); l'app mostra solo l'avviso della rivista, con il suo link | sì |
| Sketchfab (modelli 3D) | la licenza di ogni modello; 7 su 261 sono «non commerciali» e 178 senza licenza letta (conto del 28/12/2026) (Sketchfab frena le richieste) | autore e licenza accanto al modello (fatto); il visore incorporato segue le regole di Sketchfab | da chiedere |
| Pausania, trad. W.H.S. Jones (1918), edizione digitale Perseus | testo di pubblico dominio; edizione Perseus CC BY-SA | citare Perseus, link al passo (fatto) | sì |
| Natural Earth (paesi e continenti per gli strumenti) | pubblico dominio | nessuno | sì |
| Siti delle ricerche (schede «Dalle ricerche», senza Wikipedia): fatti e coordinate da articoli scientifici, registri nazionali e banche dati citati nella scheda (es. Prümers et al. 2022, *Nature* 606, e la sua tabella supplementare; XRONOS; IPHAN; INAH) | i fatti e le coordinate non sono testi protetti; ogni fonte ha le sue condizioni; i testi sono riscritti per l'Atlante, niente copiato | citare le fonti in ogni scheda (fatto) | da chiedere |
| Poche posizioni corrette a mano da OpenStreetMap (es. Pedra Pintada, Gran Pajatén, 23/12/2026) | ODbL | citare OpenStreetMap (fatto sulla mappa); sono singoli punti, non una parte sostanziale della banca dati | sì |

## Livelli della mappa

| Che cosa | Licenza | Obbligo | Uso commerciale |
|---|---|---|---|
| Itiner-e, strade romane (de Soto, Pažout, Brughmans et al. 2025) | CC BY 4.0 | citare gli autori sulla mappa e dire che il disegno è semplificato (fatto) | sì |
| Cliopatria, confini di imperi e regni (Seshat Global History Databank; Bennett, J. S. et al. 2025, *Scientific Data* 12, 247, doi:10.1038/s41597-025-04516-9), versione v0.2.2 | CC BY 4.0 | citare gli autori, link alla licenza, dire che cosa è cambiato: sulla mappa e nel fumetto di ogni territorio (fatto); le modifiche (disegno semplificato, nomi tradotti con Wikidata) sono scritte in `strumenti/confini_imperi.py` | sì |

## Servizi usati mentre si guarda l'Atlante

| Che cosa | Condizioni | Uso commerciale |
|---|---|---|
| MinT, traduttore di Wikimedia (traduzione delle schede) | servizio aperto di Wikimedia; i testi tradotti restano CC BY-SA come gli originali | da chiedere |
| Posta di chi scrive (bottone «Segnala un errore») | si apre l'app di posta di chi scrive, con una mail già pronta per l'indirizzo comune degli atlanti; nessun dato passa da altri servizi | sì |
| GitHub (seconda strada di «Segnala un errore») | serve un account GitHub di chi scrive; la segnalazione è pubblica | sì |
| Wikivoyage (riassunto della guida di viaggio, letto al momento solo quando si apre «Tutto su questo posto», `posto.js`) | CC BY-SA 4.0; c'è sempre il link alla pagina della guida | sì |
| Wikidata letto al momento (sito ufficiale e accessibilità in sedia a rotelle, «Tutto su questo posto») | CC0 | sì |
| Open-Meteo (previsioni dei prossimi giorni, lette al momento in «Tutto su questo posto») | dati CC BY 4.0, citato sotto le previsioni; **servizio gratuito solo per uso non commerciale**: prima di vendere l'Atlante togliere `meteo` da `PARTI_POSTO` in `app.js` o prendere il piano a pagamento | no |
| Mapillary, Panoramax, Europeana, Windy (solo collegamenti in «Tutto su questo posto»); Google Maps, Mappe Apple, Waze (solo collegamenti in «Portami lì» e «Il mio viaggio») | nessun contenuto ripreso: si apre la loro pagina | sì |
| Gli altri atlanti della serie (`dati/ponte.json` di ognuno, letto da `ponte.js` per «Nei dintorni, dagli altri atlanti») | dati propri della serie; il nostro `dati/ponte.json` (nomi e posizioni dei 6.000 siti più noti) lo scrive `strumenti/ponte.py` | sì |
