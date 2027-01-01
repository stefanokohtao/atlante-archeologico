/* Lingue dell'Atlante: italiano (lingua di partenza), inglese, castellano, francese e catalano (dal 22/12/2026).
   Ogni voce è scritta così: [italiano, inglese, castellano, francese, catalano].
   Niente mappa e niente rete: così si può provare in automatico. */
var Lingue = (function () {
  'use strict';

  var CODICI = ['it', 'en', 'es', 'fr', 'ca'];
  var ALTRE = ['en', 'es', 'fr', 'ca'];         // le lingue che hanno una colonna di traduzione (in ordine di colonna)
  var NOMI_LINGUE = { it: 'Italiano', en: 'English', es: 'Castellano', fr: 'Français', ca: 'Català' };
  var LOCALI = { it: 'it-IT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', ca: 'ca-ES' };
  var attuale = 'it';

  /* ---------- Testi dell'interfaccia ---------- */
  var VOCI = [
    /* la citazione del satellite resta in inglese, parola per parola come la chiede EOX (https://cloudless.eox.at/license-non-commercial, 31/12/2026) */
    ['Satellite: {fonte}', 'Satellite: {fonte}', 'Satélite: {fonte}', 'Satellite : {fonte}', 'Satèl·lit: {fonte}'],
    ['Carta: © {fonte}', 'Map: © {fonte}', 'Mapa: © {fonte}', 'Carte : © {fonte}', 'Mapa: © {fonte}'],
    ['Immagini ravvicinate: Esri, Maxar, Earthstar Geographics', 'Close-up imagery: Esri, Maxar, Earthstar Geographics', 'Imágenes cercanas: Esri, Maxar, Earthstar Geographics', 'Images rapprochées : Esri, Maxar, Earthstar Geographics', 'Imatges de prop: Esri, Maxar, Earthstar Geographics'],
    ['Nomi, confini, fiumi e ricerca dei luoghi: © {fonte} (OpenFreeMap, Nominatim)', 'Names, borders, rivers and place search: © {fonte} (OpenFreeMap, Nominatim)', 'Nombres, fronteras, ríos y búsqueda de lugares: © {fonte} (OpenFreeMap, Nominatim)', 'Noms, frontières, rivières et recherche de lieux : © {fonte} (OpenFreeMap, Nominatim)', 'Noms, fronteres, rius i cerca de llocs: © {fonte} (OpenFreeMap, Nominatim)'],
    ['Rilievi: Mapzen / AWS Terrain Tiles · siti: Wikidata e OpenStreetMap · testi e foto: Wikipedia (CC BY-SA)', 'Relief: Mapzen / AWS Terrain Tiles · sites: Wikidata and OpenStreetMap · texts and photos: Wikipedia (CC BY-SA)', 'Relieve: Mapzen / AWS Terrain Tiles · sitios: Wikidata y OpenStreetMap · textos y fotos: Wikipedia (CC BY-SA)', 'Relief : Mapzen / AWS Terrain Tiles · sites : Wikidata et OpenStreetMap · textes et photos : Wikipédia (CC BY-SA)', 'Relleu: Mapzen / AWS Terrain Tiles · llocs: Wikidata i OpenStreetMap · textos i fotos: Viquipèdia (CC BY-SA)'],
    ['Strade romane: {fonte} (de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0)', 'Roman roads: {fonte} (de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0)', 'Calzadas romanas: {fonte} (de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0)', 'Voies romaines : {fonte} (de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0)', 'Vies romanes: {fonte} (de Soto, Pažout, Brughmans et al. 2025, CC BY 4.0)'],
    ['Scheda MOSI cod. {codice}', 'MOSI record no. {codice}', 'Ficha MOSI n.º {codice}', 'Fiche MOSI n° {codice}', 'Fitxa MOSI, codi {codice}'],
    ['Avvicina', 'Zoom in', 'Acercar', 'Zoom avant', 'Apropa'],
    ['Chiudi', 'Close', 'Cerrar', 'Fermer', 'Tanca'],
    ['Mappa', 'Map', 'Mapa', 'Carte', 'Mapa'],
    ['Allontana', 'Zoom out', 'Alejar', 'Zoom arrière', 'Allunya'],
    ['Raddrizza la mappa', 'Straighten the map', 'Enderezar el mapa', 'Redresser la carte', 'Redreça el mapa'],
    ['Trascina per ruotare la mappa, tocca per rimettere il nord in alto', 'Drag to rotate the map, click to reset north', 'Arrastra para girar el mapa, pulsa para volver a poner el norte arriba', 'Faites glisser pour tourner la carte, cliquez pour remettre le nord en haut', 'Arrossega per girar el mapa, toca per tornar a posar el nord a dalt'],
    ['Mostra o nascondi i crediti della mappa', 'Show or hide the map credits', 'Mostrar u ocultar los créditos del mapa', 'Afficher ou masquer les crédits de la carte', 'Mostra o amaga els crèdits del mapa'],
    ['Traduzione automatica dall\'inglese: in caso di dubbio vale il testo originale.', 'Automatic translation from English: if in doubt, the original text prevails.', 'Traducción automática del inglés: en caso de duda vale el texto original.', 'Traduction automatique de l\'anglais : en cas de doute, le texte original fait foi.', 'Traducció automàtica de l\'anglès: en cas de dubte, preval el text original.'],
    ['Leggi l\'originale', 'Read the original', 'Leer el original', 'Lire l\'original', 'Llegeix l\'original'],
    ['Leggi la traduzione', 'Read the translation', 'Leer la traducción', 'Lire la traduction', 'Llegeix la traducció'],
    ['{epoche} (secondo gli archivi degli studiosi)', '{epoche} (according to scholarly archives)', '{epoche} (según los archivos de los especialistas)', '{epoche} (selon les archives des spécialistes)', '{epoche} (segons els arxius dels especialistes)'],
    ['Descrizione di Pleiades, scritta da: {autori}', 'Pleiades description, written by: {autori}', 'Descripción de Pleiades, escrita por: {autori}', 'Description de Pleiades, rédigée par : {autori}', 'Descripció de Pleiades, escrita per: {autori}'],
    ['Testo originale in inglese: lo traduco…', 'Original text in English.', 'Texto original en inglés: lo traduzco…', 'Texte original en anglais : je le traduis…', 'Text original en anglès: s\'està traduint…'],
    ['Testo originale in inglese.', 'Original text in English.', 'Texto original en inglés.', 'Texte original en anglais.', 'Text original en anglès.'],
    ['Epoche in cui il luogo è documentato secondo Pleiades: {epoche}.', 'Periods in which the place is documented according to Pleiades: {epoche}.', 'Épocas en las que el lugar está documentado según Pleiades: {epoche}.', 'Époques où le lieu est documenté selon Pleiades : {epoche}.', 'Èpoques en què el lloc està documentat segons Pleiades: {epoche}.'],
    ['IV millennio a.C.', '4th millennium BC', 'IV milenio a. C.', 'IVe millénaire av. J.-C.', 'IV mil·lenni aC'],
    ['III millennio a.C.', '3rd millennium BC', 'III milenio a. C.', 'IIIe millénaire av. J.-C.', 'III mil·lenni aC'],
    ['II millennio a.C.', '2nd millennium BC', 'II milenio a. C.', 'IIe millénaire av. J.-C.', 'II mil·lenni aC'],
    ['I millennio a.C.', '1st millennium BC', 'I milenio a. C.', 'Ier millénaire av. J.-C.', 'I mil·lenni aC'],
    ['età arcaica', 'Archaic period', 'época arcaica', 'époque archaïque', 'època arcaica'],
    ['età classica', 'Classical period', 'época clásica', 'époque classique', 'època clàssica'],
    ['età ellenistica', 'Hellenistic period', 'época helenística', 'époque hellénistique', 'època hel·lenística'],
    ['Antico Regno egizio', 'Egyptian Old Kingdom', 'Imperio Antiguo egipcio', 'Ancien Empire égyptien', 'Imperi Antic egipci'],
    ['Medio Regno egizio', 'Egyptian Middle Kingdom', 'Imperio Medio egipcio', 'Moyen Empire égyptien', 'Imperi Mitjà egipci'],
    ['Nuovo Regno egizio', 'Egyptian New Kingdom', 'Imperio Nuevo egipcio', 'Nouvel Empire égyptien', 'Imperi Nou egipci'],
    ['impero persiano achemenide', 'Achaemenid Persian Empire', 'Imperio persa aqueménida', 'Empire perse achéménide', 'Imperi persa aquemènida'],
    ['impero neoassiro e neobabilonese', 'Neo-Assyrian and Neo-Babylonian empires', 'imperios neoasirio y neobabilónico', 'empires néo-assyrien et néo-babylonien', 'imperis neoassiri i neobabilònic'],
    ['età del ferro britannica', 'British Iron Age', 'Edad del Hierro británica', 'âge du fer britannique', 'edat del ferro britànica'],
    ['età del bronzo britannica', 'British Bronze Age', 'Edad del Bronce británica', 'âge du bronze britannique', 'edat del bronze britànica'],
    ['impero ottomano', 'Ottoman Empire', 'Imperio otomano', 'Empire ottoman', 'Imperi otomà'],
    ['califfato islamico', 'Islamic caliphate', 'califato islámico', 'califat islamique', 'califat islàmic'],
    ['Il Geoportale italiano per l\'Archeologia ha qui la scheda «{nome}». Epoche riconosciute: {epoche}.', 'Italy\'s National Geoportal for Archaeology has a record here: “{nome}”. Periods identified (in Italian): {epoche}.', 'El Geoportal italiano de Arqueología tiene aquí la ficha «{nome}». Épocas reconocidas (en italiano): {epoche}.', 'Le Géoportail italien de l\'archéologie a ici la fiche « {nome} ». Époques reconnues (en italien) : {epoche}.', 'El Geoportal italià d\'Arqueologia té aquí la fitxa «{nome}». Èpoques reconegudes (en italià): {epoche}.'],
    ['Il Geoportale italiano per l\'Archeologia ha qui la scheda «{nome}».', 'Italy\'s National Geoportal for Archaeology has a record here: “{nome}”.', 'El Geoportal italiano de Arqueología tiene aquí la ficha «{nome}».', 'Le Géoportail italien de l\'archéologie a ici la fiche « {nome} ».', 'El Geoportal italià d\'Arqueologia té aquí la fitxa «{nome}».'],
    ['Le fonti non concordano sulla datazione: Wikidata indica il {anno}, dopo la fine delle testimonianze registrate da Pleiades.', 'The sources disagree on the dating: Wikidata gives {anno}, after the end of the evidence recorded by Pleiades.', 'Las fuentes no coinciden en la datación: Wikidata indica {anno}, después del final de los testimonios registrados por Pleiades.', 'Les sources ne s\'accordent pas sur la datation : Wikidata indique {anno}, après la fin des témoignages enregistrés par Pleiades.', 'Les fonts no coincideixen en la datació: la data de Wikidata ({anno}) és posterior als últims testimonis registrats per Pleiades.'],
    ['Wikidata fa risalire il sito al {anno}: più indietro delle testimonianze registrate da Pleiades.', 'Wikidata dates the site to {anno}: earlier than the evidence recorded by Pleiades.', 'Wikidata remonta el sitio a {anno}: antes de los testimonios registrados por Pleiades.', 'Wikidata fait remonter le site à {anno} : plus tôt que les témoignages enregistrés par Pleiades.', 'Segons Wikidata, el lloc es remunta a una data ({anno}) anterior als testimonis registrats per Pleiades.'],
    ['Dagli autori antichi', 'From the ancient authors', 'De los autores antiguos', 'Chez les auteurs antiques', 'Dels autors antics'],
    ['Dalle ricerche', 'From recent research', 'De las investigaciones', 'Selon les recherches', 'De les recerques'],
    ['Periodo', 'Period', 'Periodo', 'Période', 'Període'],
    ['Cultura', 'Culture', 'Cultura', 'Culture', 'Cultura'],
    ['Anni secondo queste fonti', 'Years according to these sources', 'Años según estas fuentes', 'Années selon ces sources', 'Anys segons aquestes fonts'],
    ['Nome nella lingua del posto', 'Name in the local language', 'Nombre en la lengua del lugar', 'Nom dans la langue locale', 'Nom en la llengua del lloc'],
    ['Nomi nelle lingue del posto', 'Names in the local languages', 'Nombres en las lenguas del lugar', 'Noms dans les langues locales', 'Noms en les llengües del lloc'],
    ['Notizie raccolte per l\'Atlante da un programma di intelligenza artificiale che ha letto queste fonti; un secondo programma le ha ricontrollate. Possono contenere errori: le fonti valgono più del riassunto.', 'Information gathered for the Atlas by an artificial intelligence program that read these sources; a second program checked it again. It may contain errors: the sources matter more than the summary.', 'Datos reunidos para el Atlas por un programa de inteligencia artificial que leyó estas fuentes; un segundo programa los volvió a comprobar. Pueden contener errores: las fuentes valen más que el resumen.', 'Informations réunies pour l\'Atlas par un programme d\'intelligence artificielle qui a lu ces sources ; un second programme les a revérifiées. Elles peuvent contenir des erreurs : les sources comptent plus que le résumé.', 'Dades recollides per a l\'Atles per un programa d\'intel·ligència artificial que ha llegit aquestes fonts; un segon programa les ha tornat a comprovar. Poden contenir errors: les fonts valen més que el resum.'],
    ['Sito che non ha ancora una pagina su Wikipedia: la scheda è stata scritta per l\'Atlante partendo dalle fonti elencate qui sotto, in «Dalle ricerche».', 'This site does not have a Wikipedia page yet: the card was written for the Atlas from the sources listed below, under “From recent research”.', 'Este sitio todavía no tiene una página en Wikipedia: la ficha se escribió para el Atlas a partir de las fuentes que aparecen abajo, en «De las investigaciones».', 'Ce site n\'a pas encore de page sur Wikipédia : la fiche a été écrite pour l\'Atlas à partir des sources indiquées plus bas, dans « Selon les recherches ».', 'Aquest lloc encara no té cap pàgina a la Viquipèdia: la fitxa s\'ha escrit per a l\'Atles a partir de les fonts que hi ha més avall, a «De les recerques».'],
    ['Testo scritto per l\'Atlante da un programma di intelligenza artificiale, a partire dalle fonti citate.', 'Text written for the Atlas by an artificial intelligence program, based on the sources cited.', 'Texto escrito para el Atlas por un programa de inteligencia artificial a partir de las fuentes citadas.', 'Texte écrit pour l\'Atlas par un programme d\'intelligence artificielle à partir des sources citées.', 'Text escrit per a l\'Atles per un programa d\'intel·ligència artificial a partir de les fonts citades.'],
    ['Pausania, «Descrizione della Grecia», {passo} (II secolo d.C.)', 'Pausanias, “Description of Greece”, {passo} (2nd century AD)', 'Pausanias, «Descripción de Grecia», {passo} (siglo II d. C.)', 'Pausanias, « Description de la Grèce », {passo} (IIe siècle apr. J.-C.)', 'Pausànias, «Descripció de Grècia», {passo} (segle II dC)'],
    ['Traduzione dell\'Atlante dalla versione inglese di W.H.S. Jones (1918), controllata sul testo della biblioteca Perseus.', 'English translation by W.H.S. Jones (1918), checked against the text of the Perseus Digital Library.', 'Traducción del Atlas a partir de la versión inglesa de W.H.S. Jones (1918), comprobada con el texto de la biblioteca Perseus.', 'Traduction de l\'Atlas d\'après la version anglaise de W.H.S. Jones (1918), vérifiée sur le texte de la bibliothèque Perseus.', 'Traducció de l\'Atles a partir de la versió anglesa de W.H.S. Jones (1918), comprovada amb el text de la biblioteca Perseus.'],
    ['Leggi il passo intero su Perseus', 'Read the whole passage on Perseus', 'Lee el pasaje completo en Perseus', 'Lire le passage entier sur Perseus', 'Llegeix el passatge sencer a Perseus'],
    ['Salvo le foto: {fatti} di {tutti}…', 'Saving photos: {fatti} of {tutti}…', 'Guardando fotos: {fatti} de {tutti}…', 'Enregistrement des photos : {fatti} sur {tutti}…', 'S\'estan desant les fotos: {fatti} de {tutti}…'],
    ['Fatto: {n} schede e {foto} foto si possono vedere anche senza rete. Della mappa restano le zone che hai già guardato.', 'Done: {n} pages and {foto} photos are now available offline. The map keeps the areas you have already looked at.', 'Hecho: {n} fichas y {foto} fotos se pueden ver también sin conexión. Del mapa quedan las zonas que ya has mirado.', 'Terminé : {n} fiches et {foto} photos sont disponibles hors ligne. La carte garde les zones que vous avez déjà regardées.', 'Fet: ja es poden veure sense connexió les fitxes ({n}) i les fotos ({foto}). Del mapa, es conserven les zones que ja has mirat.'],
    ['Secondo il Digital Atlas of the Roman Empire il luogo è documentato dal {da} fino a oggi (è il periodo delle testimonianze, non la data di fondazione).', 'According to the Digital Atlas of the Roman Empire the place is documented from {da} to the present day (the period of the evidence, not the foundation date).', 'Según el Digital Atlas of the Roman Empire el lugar está documentado desde {da} hasta hoy (es el periodo de los testimonios, no la fecha de fundación).', 'Selon le Digital Atlas of the Roman Empire, le lieu est documenté de {da} à aujourd\'hui (c\'est la période des témoignages, et non la date de fondation).', 'Segons el Digital Atlas of the Roman Empire el lloc està documentat des del {da} fins avui (és el període dels testimonis, no la data de fundació).'],
    ['Secondo il Digital Atlas of the Roman Empire il luogo è documentato dal {da} al {a} (è il periodo delle testimonianze, non la data di fondazione).', 'According to the Digital Atlas of the Roman Empire the place is documented from {da} to {a} (the period of the evidence, not the foundation date).', 'Según el Digital Atlas of the Roman Empire el lugar está documentado desde {da} hasta {a} (es el periodo de los testimonios, no la fecha de fundación).', 'Selon le Digital Atlas of the Roman Empire, le lieu est documenté de {da} à {a} (c\'est la période des témoignages, et non la date de fondation).', 'Segons el Digital Atlas of the Roman Empire el lloc està documentat des del {da} fins al {a} (és el període dels testimonis, no la data de fundació).'],
    ['Attenzione: {archivio} colloca questo luogo a {km} km dal punto segnato qui (per isole, regioni e grandi città può essere normale).', 'Note: {archivio} places this site {km} km from the point marked here (for islands, regions and large cities this can be normal).', 'Atención: {archivio} sitúa este lugar a {km} km del punto marcado aquí (en islas, regiones y grandes ciudades puede ser normal).', 'Attention : {archivio} situe ce lieu à {km} km du point marqué ici (pour les îles, régions et grandes villes, cela peut être normal).', 'Atenció: {archivio} situa aquest lloc a {km} km del punt marcat aquí (en illes, regions i grans ciutats pot ser normal).'],
    ['La posizione sulla mappa concorda con: {archivi}.', 'The position on the map agrees with: {archivi}.', 'La posición en el mapa coincide con: {archivi}.', 'La position sur la carte concorde avec : {archivi}.', 'La posició al mapa coincideix amb: {archivi}.'],
    ['Patrimonio mondiale UNESCO dal {anno}. Criteri: {criteri}.', 'UNESCO World Heritage since {anno}. Criteria: {criteri}.', 'Patrimonio Mundial de la UNESCO desde {anno}. Criterios: {criteri}.', 'Patrimoine mondial de l\'UNESCO depuis {anno}. Critères : {criteri}.', 'Patrimoni de la Humanitat de la UNESCO des del {anno}. Criteris: {criteri}.'],
    ['L\'UNESCO lo ha iscritto nella lista del patrimonio in pericolo.', 'UNESCO has placed it on the List of World Heritage in Danger.', 'La UNESCO lo ha inscrito en la Lista del Patrimonio en Peligro.', 'L\'UNESCO l\'a inscrit sur la Liste du patrimoine en péril.', 'La UNESCO l\'ha inscrit a la llista del patrimoni en perill.'],
    ['In Francia è monumento storico protetto dal {anno} (registro Mérimée).', 'In France it has been a protected historic monument since {anno} (Mérimée register).', 'En Francia es monumento histórico protegido desde {anno} (registro Mérimée).', 'En France, il est monument historique protégé depuis {anno} (base Mérimée).', 'A França és monument històric protegit des del {anno} (registre Mérimée).'],
    ['Datazione secondo il registro francese: «{testo}».', 'Dating according to the French register: “{testo}”.', 'Datación según el registro francés: «{testo}».', 'Datation selon la base française : « {testo} ».', 'Datació segons el registre francès: «{testo}».'],
    ['▶ Fai scorrere i secoli', '▶ Let the centuries roll', '▶ Deja correr los siglos', '▶ Faire défiler les siècles', '▶ Fes córrer els segles'],
    ['■ Ferma', '■ Stop', '■ Parar', '■ Arrêter', '■ Atura'],
    ['Fa avanzare il tempo da solo: i siti compaiono sulla mappa nell\'ordine in cui sono nati', 'Moves time forward by itself: sites appear on the map in the order they came into being', 'Hace avanzar el tiempo solo: los sitios aparecen en el mapa en el orden en que nacieron', 'Fait avancer le temps tout seul : les sites apparaissent sur la carte dans l\'ordre où ils sont nés', 'Fa avançar el temps tot sol: els llocs apareixen al mapa en l\'ordre en què van néixer'],
    ['I miei luoghi', 'My places', 'Mis lugares', 'Mes lieux', 'Els meus llocs'],
    ['Apri la scheda di un sito e tocca «★ Preferito», «✓ Ci sono stato» o «✎ La mia nota»: restano salvati su questo apparecchio, senza iscrizione.', 'Open a site\'s page and tap “★ Favourite”, “✓ I\'ve been there” or “✎ My note”: they stay saved on this device, no sign-up needed.', 'Abre la ficha de un sitio y toca «★ Favorito», «✓ He estado» o «✎ Mi nota»: quedan guardados en este dispositivo, sin registro.', 'Ouvrez la fiche d\'un site et touchez « ★ Favori », « ✓ J\'y suis allé » ou « ✎ Ma note » : ils restent enregistrés sur cet appareil, sans inscription.', 'Obre la fitxa d\'un lloc i toca «★ Preferit», «✓ Hi he estat» o «✎ La meva nota»: queden desats en aquest dispositiu, sense haver-te de registrar.'],
    ['Preferiti', 'Favourites', 'Favoritos', 'Favoris', 'Preferits'],
    ['Preferito', 'Favourite', 'Favorito', 'Favori', 'Preferit'],
    ['Ci sono stato', 'I\'ve been there', 'He estado', 'J\'y suis allé', 'Hi he estat'],
    ['Con una nota', 'With a note', 'Con una nota', 'Avec une note', 'Amb una nota'],
    ['In fila nel tempo', 'In order through time', 'En fila en el tiempo', 'En ordre dans le temps', 'En fila en el temps'],
    ['Come si chiamava?', 'What was it called?', '¿Cómo se llamaba?', 'Comment s\'appelait-il ?', 'Com es deia?'],
    ['Metti in fila dal più antico al più recente', 'Put them in order from oldest to newest', 'Ordénalos del más antiguo al más reciente', 'Range-les du plus ancien au plus récent', 'Posa\'ls en ordre del més antic al més recent'],
    ['Fra i nomi antichi di questo luogo c\'è «{antico}». Quale luogo è?', 'One of the ancient names of this place is “{antico}”. Which place is it?', 'Uno de los nombres antiguos de este lugar es «{antico}». ¿Qué lugar es?', 'L\'un des noms antiques de ce lieu est « {antico} ». Quel lieu est-ce ?', 'Un dels noms antics d\'aquest lloc és «{antico}». Quin lloc és?'],
    ['Nome antico secondo Pleiades', 'Ancient name according to Pleiades', 'Nombre antiguo según Pleiades', 'Nom antique selon Pleiades', 'Nom antic segons Pleiades'],
    ['Testo scritto con l\'intelligenza artificiale, non ancora riletto da un esperto.', 'Text written with artificial intelligence, not yet reviewed by an expert.', 'Texto escrito con inteligencia artificial, todavía no revisado por un experto.', 'Texte rédigé avec l\'intelligence artificielle, pas encore relu par un expert.', 'Text escrit amb intel·ligència artificial, encara no revisat per un expert.'],
    ['Testo scritto con l\'intelligenza artificiale e riletto da una persona.', 'Text written with artificial intelligence and reviewed by a person.', 'Texto escrito con inteligencia artificial y revisado por una persona.', 'Texte rédigé avec l\'intelligence artificielle et relu par une personne.', 'Text escrit amb intel·ligència artificial i revisat per una persona.'],
    ['Dalla Viquipèdia', 'From the Viquipèdia', 'De la Viquipèdia', 'De la Viquipèdia', 'De la Viquipèdia'],
    ['Inizio della voce della Viquipèdia (licenza CC BY-SA 4.0).', 'Beginning of the Viquipèdia article (CC BY-SA 4.0 licence).', 'Inicio del artículo de la Viquipèdia (licencia CC BY-SA 4.0).', 'Début de l\'article de la Viquipèdia (licence CC BY-SA 4.0).', 'Inici de l\'article de la Viquipèdia (llicència CC BY-SA 4.0).'],
    ['Leggi tutto sulla Viquipèdia', 'Read it all on Viquipèdia', 'Leer todo en la Viquipèdia', 'Tout lire sur la Viquipèdia', 'Llegeix-ho tot a la Viquipèdia'],
    ['Traduzione catalana preparata per l\'Atlante con l\'intelligenza artificiale, non ancora riletta da un madrelingua.', 'Catalan translation prepared for the Atlas with artificial intelligence, not yet reviewed by a native speaker.', 'Traducción catalana preparada para el Atlas con inteligencia artificial, todavía no revisada por un hablante nativo.', 'Traduction catalane préparée pour l\'Atlas avec l\'intelligence artificielle, pas encore relue par un locuteur natif.', 'Traducció catalana preparada per a l\'Atles amb intel·ligència artificial, encara no revisada per cap parlant nadiu.'],
    ['La mia nota', 'My note', 'Mi nota', 'Ma note', 'La meva nota'],
    ['(resta solo su questo dispositivo)', '(stays only on this device)', '(se queda solo en este dispositivo)', '(reste uniquement sur cet appareil)', '(només es queda en aquest dispositiu)'],
    ['Scritta il {data}', 'Written on {data}', 'Escrita el {data}', 'Écrite le {data}', 'Escrita: {data}'],
    ['Salvata il {data}', 'Saved on {data}', 'Guardada el {data}', 'Enregistrée le {data}', 'Desada: {data}'],
    ['Nota cancellata', 'Note deleted', 'Nota borrada', 'Note supprimée', 'Nota esborrada'],
    ['Non riesco a salvare la nota su questo dispositivo', 'I can\'t save the note on this device', 'No consigo guardar la nota en este dispositivo', 'Impossible d\'enregistrer la note sur cet appareil', 'No s\'ha pogut desar la nota en aquest dispositiu'],
    ['Qui ci sono altri {n} siti: tocca per avvicinarti', 'There are {n} more sites here: tap to zoom in', 'Aquí hay {n} sitios más: toca para acercarte', 'Il y a {n} autres sites ici : touchez pour vous approcher', 'Aquí hi ha {n} llocs més: toca per apropar-t\'hi'],
    ['Solo i siti presenti negli archivi degli studiosi', 'Only sites found in scholars\' databases', 'Solo los sitios presentes en los archivos de los especialistas', 'Seulement les sites présents dans les bases des chercheurs', 'Només els llocs que són als arxius dels especialistes'],
    ['Salva per l\'uso senza rete', 'Save for offline use', 'Guardar para usar sin conexión', 'Enregistrer pour l\'usage hors ligne', 'Desa per fer-lo servir sense connexió'],
    ['Salva le schede del paese scelto, dei tuoi luoghi o della zona di mappa che vedi, per leggerle anche dove non c\'è rete', 'Saves the pages of the chosen country, of your places or of the map area you see, to read them even with no connection', 'Guarda las fichas del país elegido, de tus lugares o de la zona del mapa que ves, para leerlas también sin conexión', 'Enregistre les fiches du pays choisi, de vos lieux ou de la zone de carte visible, pour les lire même sans connexion', 'Desa les fitxes del país triat, dels teus llocs o de la zona del mapa que veus, per llegir-les també on no hi ha connexió'],
    ['Densità', 'Density', 'Densidad', 'Densité', 'Densitat'],
    ['Colora la mappa dove i siti sono più fitti; avvicinando la mappa tornano i punti', 'Colours the map where sites are densest; zoom in and the dots come back', 'Colorea el mapa donde los sitios son más densos; al acercar vuelven los puntos', 'Colore la carte là où les sites sont les plus denses ; en zoomant, les points reviennent', 'Acoloreix el mapa on els llocs són més densos; en apropar-te, tornen a aparèixer els punts'],
    ['Cosa dicono gli studiosi', 'What scholars say', 'Qué dicen los especialistas', 'Ce que disent les chercheurs', 'Què diuen els especialistes'],
    ['Questo sito non compare negli archivi degli studiosi che l\'Atlante consulta: le notizie di questa scheda vengono solo da Wikipedia e Wikidata.', 'This site does not appear in the scholars\' databases the Atlas consults: the information on this page comes only from Wikipedia and Wikidata.', 'Este sitio no aparece en los archivos de especialistas que consulta el Atlas: los datos de esta ficha proceden solo de Wikipedia y Wikidata.', 'Ce site ne figure pas dans les bases de chercheurs que l\'Atlas consulte : les informations de cette fiche viennent seulement de Wikipédia et Wikidata.', 'Aquest lloc no apareix als arxius d\'especialistes que consulta l\'Atles: les dades d\'aquesta fitxa provenen només de la Viquipèdia i de Wikidata.'],
    ['Questo sito non compare negli archivi degli studiosi che l\'Atlante consulta: le notizie di questa scheda vengono dalle fonti elencate in «Dalle ricerche».', 'This site does not appear in the scholars\' databases the Atlas consults: the information on this page comes from the sources listed under “From recent research”.', 'Este sitio no aparece en los archivos de especialistas que consulta el Atlas: los datos de esta ficha proceden de las fuentes citadas en «De las investigaciones».', 'Ce site ne figure pas dans les bases de chercheurs que l\'Atlas consulte : les informations de cette fiche viennent des sources citées dans « Selon les recherches ».', 'Aquest lloc no apareix als arxius d\'especialistes que consulta l\'Atles: les dades d\'aquesta fitxa provenen de les fonts citades a «De les recerques».'],
    ['Secondo Pleiades, l\'archivio universitario dei luoghi antichi, il luogo è documentato dal {da} fino a oggi (è il periodo delle testimonianze, non la data di fondazione).', 'According to Pleiades, the university gazetteer of ancient places, the place is documented from {da} to the present day (the period of the evidence, not the foundation date).', 'Según Pleiades, el archivo universitario de los lugares antiguos, el lugar está documentado desde {da} hasta hoy (es el periodo de los testimonios, no la fecha de fundación).', 'Selon Pleiades, le répertoire universitaire des lieux antiques, le lieu est documenté de {da} à aujourd\'hui (c\'est la période des témoignages, et non la date de fondation).', 'Segons Pleiades, l\'arxiu universitari dels llocs antics, el lloc està documentat des del {da} fins avui (és el període dels testimonis, no la data de fundació).'],
    ['Secondo Pleiades, l\'archivio universitario dei luoghi antichi, il luogo è documentato dal {da} al {a} (è il periodo delle testimonianze, non la data di fondazione).', 'According to Pleiades, the university gazetteer of ancient places, the place is documented from {da} to {a} (the period of the evidence, not the foundation date).', 'Según Pleiades, el archivo universitario de los lugares antiguos, el lugar está documentado desde {da} hasta {a} (es el periodo de los testimonios, no la fecha de fundación).', 'Selon Pleiades, le répertoire universitaire des lieux antiques, le lieu est documenté de {da} à {a} (c\'est la période des témoignages, et non la date de fondation).', 'Segons Pleiades, l\'arxiu universitari dels llocs antics, el lloc està documentat des del {da} fins al {a} (és el període dels testimonis, no la data de fundació).'],
    ['Le fonti non concordano sulla datazione: Wikidata indica il {anno}, fuori dal periodo dato da Pleiades.', 'The sources disagree on the dating: Wikidata gives {anno}, outside the period given by Pleiades.', 'Las fuentes no coinciden en la datación: Wikidata indica {anno}, fuera del periodo que da Pleiades.', 'Les sources ne s\'accordent pas sur la datation : Wikidata indique {anno}, hors de la période donnée par Pleiades.', 'Les fonts no coincideixen en la datació: la data de Wikidata ({anno}) queda fora del període que dona Pleiades.'],
    ['La datazione di Wikidata ({anno}) rientra nel periodo indicato da Pleiades.', 'Wikidata\'s dating ({anno}) falls within the period given by Pleiades.', 'La datación de Wikidata ({anno}) entra en el periodo indicado por Pleiades.', 'La datation de Wikidata ({anno}) entre dans la période indiquée par Pleiades.', 'La datació de Wikidata ({anno}) entra en el període indicat per Pleiades.'],
    ['Attenzione: Pleiades colloca questo luogo a {km} km dal punto segnato qui (per isole, regioni e grandi città può essere normale).', 'Note: Pleiades places this site {km} km from the point marked here (for islands, regions and large cities this can be normal).', 'Atención: Pleiades sitúa este lugar a {km} km del punto marcado aquí (en islas, regiones y grandes ciudades puede ser normal).', 'Attention : Pleiades situe ce lieu à {km} km du point marqué ici (pour les îles, régions et grandes villes, cela peut être normal).', 'Atenció: Pleiades situa aquest lloc a {km} km del punt marcat aquí (en illes, regions i grans ciutats pot ser normal).'],
    ['La posizione sulla mappa concorda con quella di Pleiades.', 'The position on the map agrees with Pleiades.', 'La posición en el mapa coincide con la de Pleiades.', 'La position sur la carte concorde avec celle de Pleiades.', 'La posició al mapa coincideix amb la de Pleiades.'],
    ['Leggi cosa ne scrissero gli autori antichi (ToposText)', 'Read what ancient authors wrote about it (ToposText)', 'Lee lo que escribieron los autores antiguos (ToposText)', 'Lire ce qu\'en ont écrit les auteurs antiques (ToposText)', 'Llegeix què n\'escrivien els autors antics (ToposText)'],
    ['Archivi degli studiosi', 'Scholars\' databases', 'Archivos de especialistas', 'Bases des chercheurs', 'Arxius d\'especialistes'],
    ['Registri ufficiali', 'Official registers', 'Registros oficiales', 'Registres officiels', 'Registres oficials'],
    ['Enciclopedie', 'Encyclopaedias', 'Enciclopedias', 'Encyclopédies', 'Enciclopèdies'],
    ['Si aprono in una nuova scheda, nella lingua dell\'archivio. Dove le fonti non concordano, l\'Atlante lo segnala invece di scegliere.', 'They open in a new tab, in the database\'s own language. Where sources disagree, the Atlas says so instead of choosing.', 'Se abren en una pestaña nueva, en el idioma del archivo. Donde las fuentes no coinciden, el Atlas lo señala en lugar de elegir.', 'Elles s\'ouvrent dans un nouvel onglet, dans la langue de la base. Là où les sources divergent, l\'Atlas le signale au lieu de choisir.', 'S\'obren en una pestanya nova, en la llengua de l\'arxiu. On les fonts no coincideixen, l\'Atles ho assenyala en lloc de triar.'],
    ['Apre le indicazioni stradali nell\'app delle mappe: {indirizzo}', 'Opens directions in the maps app: {indirizzo}', 'Abre las indicaciones en la aplicación de mapas: {indirizzo}', 'Ouvre l\'itinéraire dans l\'application de cartes : {indirizzo}', 'Obre les indicacions a l\'aplicació de mapes: {indirizzo}'],
    ['Portami lì', 'Take me there', 'Llévame allí', 'M\'y rendre', 'Porta-m\'hi'],
    ['Scegli prima un paese, oppure avvicina la mappa alla zona che ti interessa.', 'First choose a country, or zoom the map to the area you care about.', 'Elige primero un país, o acerca el mapa a la zona que te interesa.', 'Choisissez d\'abord un pays, ou zoomez sur la zone qui vous intéresse.', 'Tria primer un país, o apropa el mapa a la zona que t\'interessa.'],
    ['Qui non ci sono schede da salvare.', 'There are no pages to save here.', 'Aquí no hay fichas que guardar.', 'Il n\'y a pas de fiches à enregistrer ici.', 'Aquí no hi ha fitxes per desar.'],
    ['Sono troppi siti per salvarli tutti insieme: scegli un paese, oppure avvicina la mappa.', 'Too many sites to save at once: choose a country, or zoom in on the map.', 'Son demasiados sitios para guardarlos a la vez: elige un país o acerca el mapa.', 'Trop de sites à enregistrer d\'un coup : choisissez un pays ou zoomez sur la carte.', 'Hi ha massa llocs per desar-los tots alhora: tria un país, o apropa el mapa.'],
    ['Salvo le schede: {fatti} di {tutti}…', 'Saving pages: {fatti} of {tutti}…', 'Guardando fichas: {fatti} de {tutti}…', 'Enregistrement des fiches : {fatti} sur {tutti}…', 'S\'estan desant les fitxes: {fatti} de {tutti}…'],
    ['Questo browser non lascia salvare l\'Atlante per l\'uso senza rete.', 'This browser does not allow saving the Atlas for offline use.', 'Este navegador no permite guardar el Atlas para usarlo sin conexión.', 'Ce navigateur ne permet pas d\'enregistrer l\'Atlas pour une utilisation hors ligne.', 'Aquest navegador no permet desar l\'Atles per fer-lo servir sense connexió.'],
    ['Non sono riuscito a salvare tutto: controlla la rete e riprova.', 'I couldn\'t save everything: check the connection and try again.', 'No he podido guardarlo todo: revisa la conexión y vuelve a intentarlo.', 'Je n\'ai pas pu tout enregistrer : vérifiez la connexion et réessayez.', 'No s\'ha pogut desar tot: comprova la connexió i torna-ho a provar.'],
    ['Fatto: {n} schede si possono leggere anche senza rete. Senza rete restano fuori le foto e lo sfondo della mappa.', 'Done: {n} pages can now be read offline. Photos and the map background are not available offline.', 'Hecho: {n} fichas se pueden leer también sin conexión. Sin conexión no están las fotos ni el fondo del mapa.', 'Terminé : {n} fiches peuvent être lues hors ligne. Hors ligne, les photos et le fond de carte ne sont pas disponibles.', 'Fet: ja es poden llegir sense connexió les fitxes desades ({n}). Sense connexió no es veuen les fotos ni el fons del mapa.'],
    ['Atlante Archeologico', 'Archaeological Atlas', 'Atlas Arqueológico', 'Atlas archéologique', 'Atles Arqueològic'],
    ['I siti archeologici del mondo, dalla preistoria a oggi', 'The world\'s archaeological sites, from prehistory to today', 'Los sitios arqueológicos del mundo, de la prehistoria a hoy', 'Les sites archéologiques du monde, de la préhistoire à aujourd\'hui', 'Els jaciments arqueològics del món, de la prehistòria fins avui'],
    ['Cerca un sito, un paese o una civiltà', 'Search for a site, a country or a civilisation', 'Busca un sitio, un país o una civilización', 'Chercher un site, un pays ou une civilisation', 'Cerca un jaciment, un país o una civilització'],
    ['Cerca sito, paese, tipo…', 'Search site, country, type…', 'Busca sitio, país, tipo…', 'Chercher site, pays, type…', 'Cerca lloc, país, tipus…'],
    ['Lingua', 'Language', 'Idioma', 'Langue', 'Llengua'],
    ['Lingua dell\'app', 'App language', 'Idioma de la aplicación', 'Langue de l\'application', 'Llengua de l\'aplicació'],
    ['Paese', 'Country', 'País', 'Pays', 'País'],
    ['Tutti i tipi', 'All types', 'Todos los tipos', 'Tous les types', 'Tots els tipus'],
    ['Tipo di luogo', 'Kind of place', 'Tipo de lugar', 'Type de lieu', 'Tipus de lloc'],
    ['Coordinate', 'Coordinates', 'Coordenadas', 'Coordonnées', 'Coordenades'],
    ['Relitti e navi antiche', 'Wrecks and ancient ships', 'Pecios y naves antiguas', 'Épaves et navires anciens', 'Derelictes i vaixells antics'],
    ['Megaliti e pietre erette', 'Megaliths and standing stones', 'Megalitos y piedras erguidas', 'Mégalithes et pierres dressées', 'Megàlits i pedres dretes'],
    ['Grotte e arte rupestre', 'Caves and rock art', 'Cuevas y arte rupestre', 'Grottes et art rupestre', 'Coves i art rupestre'],
    ['Tombe e necropoli', 'Tombs and necropolises', 'Tumbas y necrópolis', 'Tombes et nécropoles', 'Tombes i necròpolis'],
    ['Templi, santuari e chiese', 'Temples, sanctuaries and churches', 'Templos, santuarios e iglesias', 'Temples, sanctuaires et églises', 'Temples, santuaris i esglésies'],
    ['Castelli e fortificazioni', 'Castles and fortifications', 'Castillos y fortificaciones', 'Châteaux et fortifications', 'Castells i fortificacions'],
    ['Teatri, terme e opere pubbliche', 'Theatres, baths and public works', 'Teatros, termas y obras públicas', 'Théâtres, thermes et ouvrages publics', 'Teatres, termes i obres públiques'],
    ['Ville, palazzi e case', 'Villas, palaces and houses', 'Villas, palacios y casas', 'Villas, palais et maisons', 'Vil·les, palaus i cases'],
    ['Città e villaggi antichi', 'Ancient cities and villages', 'Ciudades y aldeas antiguas', 'Villes et villages anciens', 'Ciutats i poblats antics'],
    ['Cave, miniere e officine', 'Quarries, mines and workshops', 'Canteras, minas y talleres', 'Carrières, mines et ateliers', 'Pedreres, mines i tallers'],
    ['Musei e parchi archeologici', 'Museums and archaeological parks', 'Museos y parques arqueológicos', 'Musées et parcs archéologiques', 'Museus i parcs arqueològics'],
    ['Altri siti archeologici', 'Other archaeological sites', 'Otros sitios arqueológicos', 'Autres sites archéologiques', 'Altres jaciments arqueològics'],
    ['Cerca un sito o una città', 'Search for a site or a city', 'Busca un sitio o una ciudad', 'Chercher un site ou une ville', 'Cerca un jaciment o una ciutat'],
    ['Cerca un sito o una città…', 'Search for a site or a city…', 'Busca un sitio o una ciudad…', 'Chercher un site ou une ville…', 'Cerca un jaciment o una ciutat…'],
    ['Cerca «{nome}» fra città e paesi del mondo', 'Search “{nome}” among the cities and towns of the world', 'Busca «{nome}» entre ciudades y pueblos del mundo', 'Chercher « {nome} » parmi les villes et villages du monde', 'Cerca «{nome}» entre les ciutats i els pobles del món'],
    ['Più luoghi con questo nome: scegli quello giusto', 'Several places share this name: choose the right one', 'Varios lugares con este nombre: elige el correcto', 'Plusieurs lieux portent ce nom : choisissez le bon', 'Hi ha diversos llocs amb aquest nom: tria el correcte'],
    ['Siti intorno a {luogo}, dal più vicino.', 'Sites around {luogo}, nearest first.', 'Sitios alrededor de {luogo}, del más cercano al más lejano.', 'Sites autour de {luogo}, du plus proche.', 'Llocs al voltant de {luogo}, del més proper al més llunyà.'],
    ['♪ Musica', '♪ Music', '♪ Música', '♪ Musique', '♪ Música'],
    ['Accende o spegne la musica di sottofondo: flauto, arpa, archi e lira antica', 'Turns the background music on or off: flute, harp, strings and ancient lyre', 'Enciende o apaga la música de fondo: flauta, arpa, cuerdas y lira antigua', 'Allume ou éteint la musique de fond : flûte, harpe, cordes et lyre antique', 'Engega o apaga la música de fons: flauta, arpa, corda i lira antiga'],
    ['Tutti i paesi', 'All countries', 'Todos los países', 'Tous les pays', 'Tots els països'],
    ['Confronti e numeri', 'Compare and statistics', 'Comparar y estadísticas', 'Comparer et statistiques', 'Comparacions i xifres'],
    ['Sito a caso', 'Random site', 'Sitio al azar', 'Site au hasard', 'Lloc a l\'atzar'],
    ['Apre la scheda di un sito scelto a caso fra quelli che stai vedendo', 'Opens the page of a site picked at random among those you are viewing', 'Abre la ficha de un sitio elegido al azar entre los que estás viendo', 'Ouvre la fiche d\'un site choisi au hasard parmi ceux affichés', 'Obre la fitxa d\'un lloc triat a l\'atzar entre els que veus'],
    ['Togli tutti i filtri', 'Clear all filters', 'Quitar todos los filtros', 'Effacer tous les filtres', 'Treu tots els filtres'],
    ['Epoche', 'Periods', 'Épocas', 'Époques', 'Èpoques'],
    ['Viaggio nel tempo', 'Time travel', 'Viaje en el tiempo', 'Voyage dans le temps', 'Viatge en el temps'],
    ['Mostra ciò che esisteva già nel:', 'Show what already existed by:', 'Muestra lo que ya existía en:', 'Afficher ce qui existait déjà en :', 'Mostra el que ja existia:'],
    ['oggi', 'today', 'hoy', 'aujourd\'hui', 'avui'],
    ['3 milioni di anni fa', '3 million years ago', 'hace 3 millones de años', 'il y a 3 millions d\'années', 'fa 3 milions d\'anys'],
    ['Anno fino al quale mostrare i siti', 'Year up to which sites are shown', 'Año hasta el que se muestran los sitios', 'Année jusqu\'à laquelle afficher les sites', 'Any fins al qual es mostren els llocs'],
    ['Altre scelte: quali siti mostrare', 'More options: which sites to show', 'Más opciones: qué sitios mostrar', 'Plus d\'options : quels sites afficher', 'Més opcions: quins llocs mostrar'],
    ['Solo le schede scritte per l\'Atlante', 'Only the pages written for the Atlas', 'Solo las fichas escritas para el Atlas', 'Seulement les fiches écrites pour l\'Atlas', 'Només les fitxes escrites per a l\'Atles'],
    ['Solo le schede con testo in italiano', 'Only pages with text in Italian', 'Solo las fichas con texto en italiano', 'Seulement les fiches avec texte en italien', 'Només les fitxes amb text en italià'],
    ['Elenca solo i siti nella parte di mappa che vedo', 'List only the sites in the part of the map I can see', 'Lista solo los sitios de la parte del mapa que veo', 'N\'afficher que les sites de la partie visible de la carte', 'Llista només els llocs de la part del mapa que veus'],
    ['Avvicinando, mostra anche i siti minori della zona', 'When zoomed in, also show the minor sites nearby', 'Al acercar, muestra también los sitios menores de la zona', 'En zoomant, afficher aussi les sites mineurs des environs', 'En apropar-te, mostra també els llocs menors de la zona'],
    ['Punti grandi con alone: schede scritte per l\'Atlante. Punti piccoli: schede tratte da Wikipedia. Punti grigi: siti minori. Da lontano la mappa mostra i siti più noti: avvicinando la mappa compaiono tutti.',
      'Large dots with a halo: pages written for the Atlas. Small dots: pages taken from Wikipedia. Grey dots: minor sites. From far away the map shows the best-known sites: zoom in and they all appear.',
      'Puntos grandes con halo: fichas escritas para el Atlas. Puntos pequeños: fichas tomadas de Wikipedia. Puntos grises: sitios menores. De lejos el mapa muestra los sitios más conocidos: al acercar aparecen todos.',
      'Grands points avec halo : fiches écrites pour l\'Atlas. Petits points : fiches tirées de Wikipédia. Points gris : sites mineurs. De loin, la carte montre les sites les plus connus : en zoomant, tous apparaissent.', 'Punts grans amb halo: fitxes escrites per a l\'Atles. Punts petits: fitxes extretes de la Viquipèdia. Punts grisos: llocs menors. De lluny el mapa mostra els llocs més coneguts: en apropar-te apareixen tots.'],
    ['siti con scheda', 'sites with a page', 'sitios con ficha', 'sites avec fiche', 'llocs amb fitxa'],
    ['siti in questa parte di mappa', 'sites in this part of the map', 'sitios en esta parte del mapa', 'sites dans cette partie de la carte', 'llocs en aquesta part del mapa'],
    ['☰ Filtri', '☰ Filters', '☰ Filtros', '☰ Filtres', '☰ Filtres'],
    ['Mappa ▾', 'Map ▾', 'Mapa ▾', 'Carte ▾', 'Mapa ▾'],
    /* reperti trovati nel sito e museo dove sono oggi (Wikidata) */
    ['Reperti trovati qui', 'Finds from this site', 'Hallazgos de este sitio', 'Objets trouvés ici', 'Troballes d\'aquest lloc'],
    ['Reperto trovato qui', 'Find from this site', 'Hallazgo de este sitio', 'Objet trouvé ici', 'Troballa d\'aquest lloc'],
    ['Oggetti trovati in questo sito e museo o collezione che li conserva oggi.', 'Objects found at this site and the museum or collection that holds them today.',
      'Objetos hallados en este sitio y museo o colección que los conserva hoy.', 'Objets trouvés sur ce site et musée ou collection qui les conserve aujourd\'hui.', 'Objectes trobats en aquest lloc i el museu o la col·lecció que els conserva avui.'],
    ['Mostra tutti ({n})', 'Show all ({n})', 'Mostrar todos ({n})', 'Tout afficher ({n})', 'Mostra\'ls tots ({n})'],
    ['{n} esemplari', '{n} pieces', '{n} piezas', '{n} exemplaires', '{n} exemplars'],
    ['Modelli 3D', '3D models', 'Modelos 3D', 'Modèles 3D', 'Models 3D'],
    ['Modello 3D', '3D model', 'Modelo 3D', 'Modèle 3D', 'Model 3D'],
    ['Tocca un\'anteprima per girare il modello con il dito o con il mouse: si carica da Sketchfab solo in quel momento.',
      'Tap a preview to turn the model with your finger or mouse: it loads from Sketchfab only at that moment.',
      'Toca una vista previa para girar el modelo con el dedo o el ratón: se carga desde Sketchfab solo en ese momento.',
      'Touchez un aperçu pour faire tourner le modèle avec le doigt ou la souris : il se charge depuis Sketchfab seulement à ce moment-là.', 'Toca una previsualització per girar el model amb el dit o amb el ratolí: es carrega des de Sketchfab només en aquell moment.'],
    ['Guarda in 3D', 'View in 3D', 'Ver en 3D', 'Voir en 3D', 'Mira\'l en 3D'],
    ['Apri su Sketchfab', 'Open on Sketchfab', 'Abrir en Sketchfab', 'Ouvrir sur Sketchfab', 'Obre a Sketchfab'],
    ['Apri su Wikimedia Commons', 'Open on Wikimedia Commons', 'Abrir en Wikimedia Commons', 'Ouvrir sur Wikimedia Commons', 'Obre a Wikimedia Commons'],
    ['di {autore}', 'by {autore}', 'de {autore}', 'par {autore}', 'de {autore}'],
    ['Chiudi il modello', 'Close the model', 'Cerrar el modelo', 'Fermer le modèle', 'Tanca el model'],
    ['Ci sono {n} modelli 3D di questo sito: qui ne vedi {m}.', 'There are {n} 3D models of this site: {m} are shown here.',
      'Hay {n} modelos 3D de este sitio: aquí ves {m}.', 'Il existe {n} modèles 3D de ce site : {m} sont affichés ici.', 'Hi ha {n} models 3D d\'aquest lloc: aquí en veus {m}.'],
    ['Fonte: Wikidata (CC0); modelli da Sketchfab e Wikimedia Commons, con autore e licenza.',
      'Source: Wikidata (CC0); models from Sketchfab and Wikimedia Commons, with author and licence.',
      'Fuente: Wikidata (CC0); modelos de Sketchfab y Wikimedia Commons, con autor y licencia.',
      'Source : Wikidata (CC0) ; modèles de Sketchfab et Wikimedia Commons, avec auteur et licence.', 'Font: Wikidata (CC0); models de Sketchfab i Wikimedia Commons, amb autor i llicència.'],
    ['Wikidata conosce {n} reperti di questo sito: qui ci sono i {m} più documentati.', 'Wikidata lists {n} finds from this site: here are the {m} best documented.',
      'Wikidata registra {n} hallazgos de este sitio: aquí están los {m} mejor documentados.', 'Wikidata recense {n} objets de ce site : voici les {m} mieux documentés.', 'Wikidata registra {n} troballes d\'aquest lloc: aquí hi ha les {m} més documentades.'],
    ['Fonte: Wikidata (CC0); foto da Wikimedia Commons.', 'Source: Wikidata (CC0); photos from Wikimedia Commons.', 'Fuente: Wikidata (CC0); fotos de Wikimedia Commons.',
      'Source : Wikidata (CC0) ; photos de Wikimedia Commons.', 'Font: Wikidata (CC0); fotos de Wikimedia Commons.'],
    ['Foto su Wikimedia Commons, con autore e licenza', 'Photo on Wikimedia Commons, with author and licence', 'Foto en Wikimedia Commons, con autor y licencia',
      'Photo sur Wikimedia Commons, avec auteur et licence', 'Foto a Wikimedia Commons, amb autor i llicència'],
    ['Leggi su Wikipedia', 'Read on Wikipedia', 'Leer en Wikipedia', 'Lire sur Wikipédia', 'Llegeix a la Viquipèdia'],
    ['Scheda su Wikidata', 'Record on Wikidata', 'Ficha en Wikidata', 'Fiche sur Wikidata', 'Fitxa a Wikidata'],
    /* strade romane (Itiner-e) */
    ['Strade romane', 'Roman roads', 'Calzadas romanas', 'Voies romaines', 'Vies romanes'],
    ['Le strade dell\'Impero romano (circa 300 a.C. – 300 d.C.) secondo Itiner-e: tocca una strada per saperne di più',
      'The roads of the Roman Empire (about 300 BC – AD 300) according to Itiner-e: tap a road to learn more',
      'Las calzadas del Imperio romano (hacia 300 a. C. – 300 d. C.) según Itiner-e: toca una calzada para saber más',
      'Les voies de l\'Empire romain (vers 300 av. J.-C. – 300 apr. J.-C.) selon Itiner-e : touchez une voie pour en savoir plus', 'Les vies de l\'Imperi romà (cap al 300 aC – 300 dC) segons Itiner-e: toca una via per saber-ne més'],
    ['Strada romana', 'Roman road', 'Calzada romana', 'Voie romaine', 'Via romana'],
    ['Strada principale', 'Main road', 'Calzada principal', 'Voie principale', 'Via principal'],
    ['Strada secondaria', 'Secondary road', 'Calzada secundaria', 'Voie secondaire', 'Via secundària'],
    ['Tracciato certo', 'Route certain', 'Trazado seguro', 'Tracé certain', 'Traçat segur'],
    ['Tracciato ricostruito dagli studiosi', 'Route reconstructed by scholars', 'Trazado reconstruido por los especialistas', 'Tracé reconstitué par les spécialistes', 'Traçat reconstruït pels especialistes'],
    ['Tracciato ipotetico', 'Hypothetical route', 'Trazado hipotético', 'Tracé hypothétique', 'Traçat hipotètic'],
    ['Nomi e fonti: {elenco}', 'Names and sources: {elenco}', 'Nombres y fuentes: {elenco}', 'Noms et sources : {elenco}', 'Noms i fonts: {elenco}'],
    ['Fonte: Itiner-e (CC BY 4.0)', 'Source: Itiner-e (CC BY 4.0)', 'Fuente: Itiner-e (CC BY 4.0)', 'Source : Itiner-e (CC BY 4.0)', 'Font: Itiner-e (CC BY 4.0)'],
    ['{n} luoghi in questo punto', '{n} places at this spot', '{n} lugares en este punto', '{n} lieux à cet endroit', '{n} llocs en aquest punt'],
    ['Gli archivi li segnano tutti nello stesso punto: scegline uno.', 'The archives place them all at the same spot: choose one.', 'Los archivos los sitúan todos en el mismo punto: elige uno.', 'Les archives les placent tous au même endroit : choisissez-en un.', 'Els arxius els situen tots al mateix punt: tria\'n un.'],
    ['Non riesco a scaricare le strade romane: controlla la rete e riprova.', 'I can\'t download the Roman roads: check the connection and try again.',
      'No consigo descargar las calzadas romanas: comprueba la conexión y vuelve a intentarlo.', 'Impossible de télécharger les voies romaines : vérifiez la connexion et réessayez.', 'No s\'han pogut baixar les vies romanes: comprova la connexió i torna-ho a provar.'],
    ['Mostra o nasconde i comandi della mappa', 'Show or hide the map controls', 'Muestra u oculta los controles del mapa', 'Affiche ou masque les commandes de la carte', 'Mostra o amaga els controls del mapa'],
    /* il nome per i lettori di schermo comincia con la parola che si vede («☰ Menu»): chi comanda il telefono con la voce dice «Menu» (28/12/2026) */
    ['Menu: apri o chiudi ricerca e filtri', 'Menu: open or close search and filters', 'Menú: abrir o cerrar búsqueda y filtros', 'Menu : ouvrir ou fermer la recherche et les filtres', 'Menú: obre o tanca la cerca i els filtres'],
    ['Ricerca e filtri', 'Search and filters', 'Búsqueda y filtros', 'Recherche et filtres', 'Cerca i filtres'],
    ['Quali siti mostrare', 'Which sites to show', 'Qué sitios mostrar', 'Quels sites afficher', 'Quins llocs mostrar'],
    ['Elenco dei siti', 'List of sites', 'Lista de sitios', 'Liste des sites', 'Llista de llocs'],
    ['Forma della mappa', 'Map view', 'Vista del mapa', 'Vue de la carte', 'Forma del mapa'],
    ['Aspetto della mappa', 'Map style', 'Aspecto del mapa', 'Aspect de la carte', 'Aspecte del mapa'],
    ['Globo 3D', '3D globe', 'Globo 3D', 'Globe 3D', 'Globus 3D'],
    ['Mappa piana', 'Flat map', 'Mapa plano', 'Planisphère', 'Mapa pla'],
    ['Satellite', 'Satellite', 'Satélite', 'Satellite', 'Satèl·lit'],
    ['Carta', 'Street map', 'Callejero', 'Plan', 'Mapa'],
    ['Rilievi 3D', '3D relief', 'Relieve 3D', 'Relief 3D', 'Relleu 3D'],
    ['Trascina per girare · rotella o due dita per avvicinare · tocca un punto per la scheda', 'Drag to spin · wheel or two fingers to zoom · tap a dot for its page', 'Arrastra para girar · rueda o dos dedos para acercar · toca un punto para la ficha', 'Glissez pour tourner · molette ou deux doigts pour zoomer · touchez un point pour la fiche', 'Arrossega per girar · roda o dos dits per apropar · toca un punt per veure\'n la fitxa'],
    ['Montagne e valli in rilievo: si notano inclinando la mappa', 'Mountains and valleys in relief: tilt the map to see them', 'Montañas y valles en relieve: inclina el mapa para verlos', 'Montagnes et vallées en relief : inclinez la carte pour les voir', 'Muntanyes i valls en relleu: es veuen inclinant el mapa'],
    ['Mappa del mondo con i siti archeologici', 'World map of archaeological sites', 'Mapa del mundo con los sitios arqueológicos', 'Carte du monde des sites archéologiques', 'Mapa del món amb els jaciments arqueològics'],
    ['Fotografie dei siti più noti', 'Photographs of the best-known sites', 'Fotografías de los sitios más conocidos', 'Photographies des sites les plus connus', 'Fotografies dels llocs més coneguts'],
    ['Nascondi', 'Hide', 'Ocultar', 'Masquer', 'Amaga'],
    ['Mostra le foto', 'Show photos', 'Mostrar las fotos', 'Afficher les photos', 'Mostra les fotos'],
    ['Chiudi la scheda', 'Close the page', 'Cerrar la ficha', 'Fermer la fiche', 'Tanca la fitxa'],
    ['Nel confronto: {n} di 3 siti.', 'In the comparison: {n} of 3 sites.', 'En la comparación: {n} de 3 sitios.', 'Dans la comparaison : {n} sites sur 3.', 'A la comparació: {n} de 3 llocs.'],
    ['Vedi il confronto', 'See the comparison', 'Ver la comparación', 'Voir la comparaison', 'Mira la comparació'],
    ['Chiudi ricerca e filtri', 'Close search and filters', 'Cerrar búsqueda y filtros', 'Fermer la recherche et les filtres', 'Tanca la cerca i els filtres'],
    ['Chiudi confronti e numeri', 'Close compare and statistics', 'Cerrar comparar y estadísticas', 'Fermer comparer et statistiques', 'Tanca comparacions i xifres'],
    ['Questo dispositivo non riesce a disegnare la mappa 3D. L\'elenco e le schede funzionano lo stesso.', 'This device cannot draw the 3D map. The list and the pages still work.', 'Este dispositivo no consigue dibujar el mapa 3D. La lista y las fichas funcionan igualmente.', 'Cet appareil ne parvient pas à dessiner la carte 3D. La liste et les fiches fonctionnent quand même.', 'Aquest dispositiu no pot dibuixar el mapa 3D. La llista i les fitxes funcionen igualment.'],
    ['Clicca per aprire la scheda', 'Click to open the page', 'Haz clic para abrir la ficha', 'Cliquer pour ouvrir la fiche', 'Fes clic per obrir la fitxa'],

    ['Preistoria', 'Prehistory', 'Prehistoria', 'Préhistoire', 'Prehistòria'],
    ['Prime civiltà', 'Early civilisations', 'Primeras civilizaciones', 'Premières civilisations', 'Primeres civilitzacions'],
    ['Età classica', 'Classical antiquity', 'Antigüedad clásica', 'Antiquité classique', 'Antiguitat clàssica'],
    ['Medioevo', 'Middle Ages', 'Edad Media', 'Moyen Âge', 'Edat mitjana'],
    ['Età moderna e oggi', 'Modern era to today', 'Edad moderna y actualidad', 'Époque moderne et contemporaine', 'Edat moderna i actualitat'],
    ['Epoca non indicata', 'Period not recorded', 'Época no registrada', 'Époque non renseignée', 'Època no indicada'],
    ['prima del 3000 a.C.', 'before 3000 BC', 'antes del 3000 a. C.', 'avant 3000 av. J.-C.', 'abans del 3000 aC'],
    ['3000 – 800 a.C.', '3000 – 800 BC', '3000 – 800 a. C.', '3000 – 800 av. J.-C.', '3000 – 800 aC'],
    ['800 a.C. – 476 d.C.', '800 BC – AD 476', '800 a. C. – 476 d. C.', '800 av. J.-C. – 476 apr. J.-C.', '800 aC – 476 dC'],
    ['dal 1492 a oggi', 'from 1492 to today', 'desde 1492 hasta hoy', 'de 1492 à aujourd\'hui', 'del 1492 fins avui'],
    ['data non registrata negli archivi', 'date not recorded in the archives', 'fecha no registrada en los archivos', 'date non renseignée dans les archives', 'data no registrada als arxius'],
    ['prima del 1700', 'before 1700', 'antes de 1700', 'avant 1700', 'abans del 1700'],
    ['dal 2000 a oggi', 'from 2000 to today', 'desde 2000 hasta hoy', 'de 2000 à aujourd\'hui', 'del 2000 fins avui'],
    ['stima', 'estimate', 'estimación', 'estimation', 'estimació'],
    ['epoca stimata dalla descrizione', 'period estimated from the description', 'época estimada a partir de la descripción', 'époque estimée d\'après la description', 'època estimada a partir de la descripció'],
    ['periodo registrato negli archivi', 'period recorded in the archives', 'periodo registrado en los archivos', 'période enregistrée dans les archives', 'període registrat als arxius'],
    ['anno indicativo del naufragio o della costruzione', 'approximate year of the wreck or of construction', 'año aproximado del naufragio o de la construcción', 'année approximative du naufrage ou de la construction', 'any aproximat del naufragi o de la construcció'],

    ['Nessun sito con scheda in questa parte di mappa: sposta o allontana la mappa.', 'No sites with a page in this part of the map: move the map or zoom out.', 'Ningún sitio con ficha en esta parte del mapa: mueve o aleja el mapa.', 'Aucun site avec fiche dans cette partie de la carte : déplacez la carte ou dézoomez.', 'Cap lloc amb fitxa en aquesta part del mapa: mou o allunya el mapa.'],
    ['Nessun sito con questi filtri. Prova con meno parole, o premi «Togli tutti i filtri».', 'No sites match these filters. Try fewer words, or press “Clear all filters”.', 'Ningún sitio coincide con estos filtros. Prueba con menos palabras o pulsa «Quitar todos los filtros».', 'Aucun site ne correspond à ces filtres. Essayez avec moins de mots ou appuyez sur « Effacer tous les filtres ».', 'Cap lloc amb aquests filtres. Prova amb menys paraules, o prem «Treu tots els filtres».'],
    ['Testo della scheda in {lingua}', 'Page text in {lingua}', 'Texto de la ficha en {lingua}', 'Texte de la fiche en {lingua}', 'Text de la fitxa en {lingua}'],
    ['Mostrati i {n} più noti: per trovare gli altri usa la ricerca, il paese o la mappa.', 'Showing the {n} best known: to find the others use the search, the country or the map.', 'Se muestran los {n} más conocidos: para encontrar los demás usa la búsqueda, el país o el mapa.', 'Les {n} plus connus sont affichés : pour trouver les autres, utilisez la recherche, le pays ou la carte.', 'Es mostren els {n} més coneguts: per trobar els altres fes servir la cerca, el país o el mapa.'],
    ['Carico la scheda…', 'Loading the page…', 'Cargando la ficha…', 'Chargement de la fiche…', 'S\'està carregant la fitxa…'],
    ['Non riesco a leggere la scheda di questo sito.', 'This site\'s page could not be loaded.', 'No se ha podido cargar la ficha de este sitio.', 'Impossible de charger la fiche de ce site.', 'No s\'ha pogut llegir la fitxa d\'aquest lloc.'],
    ['Non riesco a leggere l\'elenco dei siti.', 'The list of sites could not be loaded.', 'No se ha podido cargar la lista de sitios.', 'Impossible de charger la liste des sites.', 'No s\'ha pogut llegir la llista de llocs.'],

    ['Stai leggendo il testo originale, in {lingua}.', 'You are reading the original text, in {lingua}.', 'Estás leyendo el texto original, en {lingua}.', 'Vous lisez le texte original, en {lingua}.', 'Estàs llegint el text original, en {lingua}.'],
    ['Traduzione automatica in {a} (dal testo in {da}, con il traduttore aperto di Wikimedia): può contenere errori, soprattutto nei nomi.', 'Machine translation into {a} (from the text in {da}, with Wikimedia\'s open translator): it may contain mistakes, especially in names.', 'Traducción automática al {a} (del texto en {da}, con el traductor abierto de Wikimedia): puede contener errores, sobre todo en los nombres.', 'Traduction automatique en {a} (du texte en {da}, avec le traducteur ouvert de Wikimedia) : elle peut contenir des erreurs, surtout dans les noms.', 'Traducció automàtica: {a} (del text en {da}, amb el traductor obert de Wikimedia). Pot contenir errors, sobretot en els noms.'],
    ['Traduco in {a}… (parte {i} di {n})', 'Translating into {a}… (part {i} of {n})', 'Traduciendo al {a}… (parte {i} de {n})', 'Traduction en {a}… (partie {i} sur {n})', 'S\'està traduint ({a})… (part {i} de {n})'],
    ['Il traduttore si è fermato a metà: il resto è nella lingua originale ({lingua}). Riprova fra poco premendo di nuovo la lingua.', 'The translator stopped halfway: the rest is in the original language ({lingua}). Try again shortly by pressing the language again.', 'El traductor se ha parado a medias: el resto está en el idioma original ({lingua}). Vuelve a intentarlo dentro de poco pulsando otra vez el idioma.', 'Le traducteur s\'est arrêté en chemin : le reste est dans la langue originale ({lingua}). Réessayez bientôt en appuyant de nouveau sur la langue.', 'El traductor s\'ha aturat a mitges: la resta és en la llengua original ({lingua}). Torna-ho a provar d\'aquí a una estona prement de nou la llengua.'],
    ['Il traduttore non risponde in questo momento: qui sotto c\'è il testo originale ({lingua}). Riprova fra poco premendo di nuovo la lingua.', 'The translator is not answering right now: below is the original text ({lingua}). Try again shortly by pressing the language again.', 'El traductor no responde en este momento: abajo está el texto original ({lingua}). Vuelve a intentarlo dentro de poco pulsando otra vez el idioma.', 'Le traducteur ne répond pas pour le moment : ci-dessous, le texte original ({lingua}). Réessayez bientôt en appuyant de nouveau sur la langue.', 'El traductor no respon en aquest moment: aquí sota hi ha el text original ({lingua}). Torna-ho a provar d\'aquí a una estona prement de nou la llengua.'],
    ['Leggi in:', 'Read in:', 'Leer en:', 'Lire en :', 'Llegeix en:'],
    ['Lingua in cui leggere la scheda', 'Language to read the page in', 'Idioma en el que leer la ficha', 'Langue de lecture de la fiche', 'Llengua en què vols llegir la fitxa'],
    ['Originale ({lingua})', 'Original ({lingua})', 'Original ({lingua})', 'Original ({lingua})', 'Original ({lingua})'],
    ['Oppure', 'Or', 'O bien', 'Ou bien', 'O bé'],
    ['apri la pagina intera tradotta da Google', 'open the full page translated by Google', 'abre la página completa traducida por Google', 'ouvrir la page complète traduite par Google', 'obre la pàgina sencera traduïda per Google'],
    ['un\'altra lingua ({codice})', 'another language ({codice})', 'otro idioma ({codice})', 'une autre langue ({codice})', 'una altra llengua ({codice})'],

    ['Patrimonio UNESCO', 'UNESCO World Heritage', 'Patrimonio de la UNESCO', 'Patrimoine de l\'UNESCO', 'Patrimoni de la UNESCO'],
    ['Datazione', 'Date', 'Datación', 'Datation', 'Datació'],
    ['Civiltà', 'Civilisation', 'Civilización', 'Civilisation', 'Civilització'],
    ['Scoperto da', 'Discovered by', 'Descubierto por', 'Découvert par', 'Descobert per'],
    ['Anno della scoperta', 'Year of discovery', 'Año del descubrimiento', 'Année de la découverte', 'Any del descobriment'],
    ['Traduzione:', 'Translation:', 'Traducción:', 'Traduction :', 'Traducció:'],
    ['Traduzione dell\'Atlante:', 'Atlas translation:', 'Traducción del Atlas:', 'Traduction de l\'Atlas :', 'Traducció de l\'Atles:'],
    ['Traduzione automatica del nome «{nome}»', 'Machine translation of the name “{nome}”', 'Traducción automática del nombre «{nome}»', 'Traduction automatique du nom « {nome} »', 'Traducció automàtica del nom «{nome}»'],
    ['In lettere latine:', 'In Latin script:', 'En alfabeto latino:', 'En alphabet latin :', 'En alfabet llatí:'],
    ['In breve', 'In brief', 'En resumen', 'En bref', 'En resum'],
    ['Storia del sito', 'History of the site', 'Historia del sitio', 'Histoire du site', 'Història del lloc'],
    ['La scoperta e gli scavi', 'Discovery and excavations', 'Descubrimiento y excavaciones', 'Découverte et fouilles', 'El descobriment i les excavacions'],
    ['Reperti e monumenti', 'Finds and monuments', 'Hallazgos y monumentos', 'Vestiges et monuments', 'Troballes i monuments'],
    ['La scoperta', 'The discovery', 'El descubrimiento', 'La découverte', 'El descobriment'],
    ['Reperti e cose da vedere', 'Finds and things to see', 'Hallazgos y qué ver', 'Vestiges et choses à voir', 'Troballes i coses per veure'],
    ['Siti vicini', 'Nearby sites', 'Sitios cercanos', 'Sites à proximité', 'Llocs propers'],
    ['Vola sul sito in 3D', 'Fly over the site in 3D', 'Vuela sobre el sitio en 3D', 'Survoler le site en 3D', 'Vola sobre el lloc en 3D'],
    ['Aggiungi al confronto', 'Add to comparison', 'Añadir a la comparación', 'Ajouter à la comparaison', 'Afegeix a la comparació'],
    ['Togli dal confronto', 'Remove from comparison', 'Quitar de la comparación', 'Retirer de la comparaison', 'Treu de la comparació'],
    ['meno di 1', 'less than 1', 'menos de 1', 'moins de 1', 'menys d\'1'],
    ['Scheda scritta per l\'Atlante.', 'Page written for the Atlas.', 'Ficha escrita para el Atlas.', 'Fiche écrite pour l\'Atlas.', 'Fitxa escrita per a l\'Atles.'],
    /* luoghi fragili (strumenti/luoghi_fragili.json, 26/12/2026): la riga della fonte sotto la loro scheda */
    ['Dati da Wikidata (CC0). Per proteggere questo luogo, l\'Atlante non mostra testi, foto e collegamenti che ne indicano il punto preciso.',
      'Data from Wikidata (CC0). To protect this place, the Atlas does not show texts, photos or links that point to its exact location.',
      'Datos de Wikidata (CC0). Para proteger este lugar, el Atlas no muestra textos, fotos ni enlaces que indiquen su ubicación exacta.',
      'Données de Wikidata (CC0). Pour protéger ce lieu, l\'Atlas ne montre ni textes, ni photos, ni liens qui en indiquent l\'emplacement exact.',
      'Dades de Wikidata (CC0). Per protegir aquest lloc, l\'Atles no mostra textos, fotos ni enllaços que n\'indiquin la ubicació exacta.'],
    ['Testo tratto da Wikipedia in {lingua} (licenza CC BY-SA), dati da Wikidata.', 'Text taken from Wikipedia in {lingua} (CC BY-SA licence), data from Wikidata.', 'Texto tomado de Wikipedia en {lingua} (licencia CC BY-SA), datos de Wikidata.', 'Texte tiré de Wikipédia en {lingua} (licence CC BY-SA), données de Wikidata.', 'Text extret de la Viquipèdia en {lingua} (llicència CC BY-SA), dades de Wikidata.'],
    ['Leggi tutto su Wikipedia', 'Read the full article on Wikipedia', 'Leer el artículo completo en Wikipedia', 'Lire l\'article complet sur Wikipédia', 'Llegeix-ho tot a la Viquipèdia'],
    ['Altre fotografie di {nome}', 'More photographs of {nome}', 'Más fotografías de {nome}', 'Autres photographies de {nome}', 'Més fotografies de {nome}'],
    ['Fotografia {i} di {n}', 'Photograph {i} of {n}', 'Fotografía {i} de {n}', 'Photographie {i} sur {n}', 'Fotografia {i} de {n}'],
    ['Solo i siti Patrimonio UNESCO', 'Only UNESCO World Heritage sites', 'Solo los sitios Patrimonio de la UNESCO', 'Seulement les sites du patrimoine de l\'UNESCO', 'Només els llocs Patrimoni de la UNESCO'],
    ['Bordo dorato: Patrimonio UNESCO. Punti più grandi: i siti più conosciuti.', 'Golden edge: UNESCO World Heritage. Larger dots: the best-known sites.', 'Borde dorado: Patrimonio de la UNESCO. Puntos más grandes: los sitios más conocidos.', 'Bord doré : patrimoine de l\'UNESCO. Points plus grands : les sites les plus connus.', 'Vora daurada: Patrimoni de la UNESCO. Punts més grans: els llocs més coneguts.'],
    ['Fra i più conosciuti al mondo', 'Among the best known in the world', 'Entre los más conocidos del mundo', 'Parmi les plus connus au monde', 'Entre els més coneguts del món'],
    ['Presente in {n} pagine di Wikipedia e degli altri progetti Wikimedia', 'Found on {n} pages of Wikipedia and other Wikimedia projects', 'Presente en {n} páginas de Wikipedia y de otros proyectos de Wikimedia', 'Présent sur {n} pages de Wikipédia et d\'autres projets Wikimedia', 'Present en {n} pàgines de la Viquipèdia i d\'altres projectes de Wikimedia'],  /* «k» conta tutti i collegamenti di Wikimedia (wikibase:sitelinks), non solo le Wikipedie: controllo totale del 29/12/2026 */
    ['Pagina UNESCO', 'UNESCO page', 'Página UNESCO', 'Page UNESCO', 'Pàgina de la UNESCO'],
    ['Come arrivare', 'Get directions', 'Cómo llegar', 'Itinéraire', 'Com arribar-hi'],
    ['Categorie', 'Categories', 'Categorías', 'Catégories', 'Categories'],
    ['Siti archeologici', 'Archaeological sites', 'Sitios arqueológicos', 'Sites archéologiques', 'Jaciments arqueològics'],
    ['Templi e luoghi sacri', 'Temples and sacred places', 'Templos y lugares sagrados', 'Temples et lieux sacrés', 'Temples i llocs sagrats'],
    ['Castelli e fortezze', 'Castles and fortresses', 'Castillos y fortalezas', 'Châteaux et forteresses', 'Castells i fortaleses'],
    ['Altri luoghi UNESCO', 'Other UNESCO places', 'Otros lugares UNESCO', 'Autres lieux UNESCO', 'Altres llocs de la UNESCO'],
    ['L\'archeologia del mondo: siti, scavi e monumenti antichi', 'The archaeology of the world: sites, excavations and ancient monuments', 'La arqueología del mundo: yacimientos, excavaciones y monumentos antiguos', 'L\'archéologie du monde : sites, fouilles et monuments anciens', 'L\'arqueologia del món: jaciments, excavacions i monuments antics'],
    ['L\'atlante parte dall\'archeologia: i templi e le fortezze dell\'antichità sono già fra i siti archeologici. Tocca una categoria per aggiungere alla mappa i luoghi più recenti, fino al 1700.', 'The atlas starts from archaeology: temples and fortresses of antiquity are already among the archaeological sites. Tap a category to add later places, up to 1700, to the map.', 'El atlas parte de la arqueología: los templos y fortalezas de la Antigüedad ya están entre los sitios arqueológicos. Toca una categoría para añadir al mapa los lugares más recientes, hasta 1700.', 'L\'atlas part de l\'archéologie : les temples et forteresses de l\'Antiquité figurent déjà parmi les sites archéologiques. Touchez une catégorie pour ajouter à la carte les lieux plus récents, jusqu\'en 1700.', 'L\'atles parteix de l\'arqueologia: els temples i les fortaleses de l\'antiguitat ja són entre els jaciments arqueològics. Toca una categoria per afegir al mapa els llocs més recents, fins al 1700.'],
    ['Siti archeologici, templi, castelli e luoghi UNESCO del mondo', 'Archaeological sites, temples, castles and UNESCO places of the world', 'Sitios arqueológicos, templos, castillos y lugares UNESCO del mundo', 'Sites archéologiques, temples, châteaux et lieux UNESCO du monde', 'Jaciments arqueològics, temples, castells i llocs de la UNESCO de tot el món'],
    ['Vai a una città, un paese o una nazione', 'Go to a city, a village or a country', 'Ir a una ciudad, un pueblo o un país', 'Aller à une ville, un village ou un pays', 'Ves a una ciutat, un poble o un país'],
    ['Vai a città, paese, nazione…', 'Go to city, village, country…', 'Ir a ciudad, pueblo, país…', 'Aller à ville, village, pays…', 'Ves a ciutat, poble, país…'],
    ['Vai', 'Go', 'Ir', 'Aller', 'Ves-hi'],
    ['Siti vicino a me', 'Sites near me', 'Sitios cerca de mí', 'Sites près de moi', 'Llocs a prop meu'],
    ['Porta la mappa dove ti trovi ed elenca i siti dal più vicino', 'Moves the map to where you are and lists the sites, nearest first', 'Lleva el mapa a donde estás y muestra los sitios del más cercano al más lejano', 'Déplace la carte là où vous êtes et liste les sites du plus proche au plus éloigné', 'Porta el mapa on ets i llista els llocs del més proper al més llunyà'],
    ['Cerco il luogo…', 'Looking for the place…', 'Buscando el lugar…', 'Recherche du lieu…', 'S\'està cercant el lloc…'],
    ['Non trovo questo luogo. Prova a scriverlo in un altro modo.', 'This place was not found. Try writing it another way.', 'No encuentro este lugar. Prueba a escribirlo de otra manera.', 'Lieu introuvable. Essayez de l\'écrire autrement.', 'No s\'ha trobat aquest lloc. Prova d\'escriure\'l d\'una altra manera.'],
    ['Il servizio che cerca i luoghi non risponde. Riprova fra poco.', 'The place search service is not responding. Try again shortly.', 'El servicio de búsqueda de lugares no responde. Vuelve a intentarlo dentro de poco.', 'Le service de recherche de lieux ne répond pas. Réessayez bientôt.', 'El servei que cerca els llocs no respon. Torna-ho a provar d\'aquí a una estona.'],
    ['Non è quello giusto? Scegli qui:', 'Not the right one? Choose here:', '¿No es el correcto? Elige aquí:', 'Ce n\'est pas le bon ? Choisissez ici :', 'No és el correcte? Tria aquí:'],
    ['{n} siti con scheda attorno a {luogo}, dal più vicino.', '{n} sites with a page around {luogo}, nearest first.', '{n} sitios con ficha alrededor de {luogo}, del más cercano al más lejano.', '{n} sites avec fiche autour de {luogo}, du plus proche au plus éloigné.', 'Llocs amb fitxa al voltant de {luogo} ({n}), del més proper al més llunyà.'],
    ['Cerco la tua posizione…', 'Finding your location…', 'Buscando tu ubicación…', 'Recherche de votre position…', 'S\'està cercant la teva ubicació…'],
    ['la tua posizione', 'your position', 'tu posición', 'votre position', 'la teva ubicació'],
    ['Sei qui', 'You are here', 'Estás aquí', 'Vous êtes ici', 'Ets aquí'],
    ['Nomi e confini', 'Names and borders', 'Nombres y fronteras', 'Noms et frontières', 'Noms i fronteres'],
    ['Mostra o nasconde nomi di città e paesi, confini, fiumi, laghi e monti sulla mappa', 'Shows or hides names of cities and villages, borders, rivers, lakes and mountains on the map', 'Muestra u oculta nombres de ciudades y pueblos, fronteras, ríos, lagos y montañas en el mapa', 'Affiche ou masque les noms de villes et villages, frontières, rivières, lacs et montagnes sur la carte', 'Mostra o amaga noms de ciutats i pobles, fronteres, rius, llacs i muntanyes al mapa'],
    ['Condividi', 'Share', 'Compartir', 'Partager', 'Comparteix'],
    ['Segnala un errore', 'Report a mistake', 'Señalar un error', 'Signaler une erreur', 'Informa d\'un error'],
    ['Imperi e regni', 'Empires and kingdoms', 'Imperios y reinos', 'Empires et royaumes', 'Imperis i regnes'],
    ['Imperi, regni e popoli del passato (3400 a.C. – 1900) secondo Cliopatria: scegli l\'anno e tocca un territorio per saperne di più', 'Empires, kingdoms and peoples of the past (3400 BC – 1900) according to Cliopatria: choose the year and tap a territory to learn more', 'Imperios, reinos y pueblos del pasado (3400 a. C. – 1900) según Cliopatria: elige el año y toca un territorio para saber más', 'Empires, royaumes et peuples du passé (3400 av. J.-C. – 1900) d\'après Cliopatria : choisissez l\'année et touchez un territoire pour en savoir plus', 'Imperis, regnes i pobles del passat (3400 aC – 1900) segons Cliopatria: tria l\'any i toca un territori per saber-ne més'],
    ['Anno dei confini', 'Year of the borders', 'Año de las fronteras', 'Année des frontières', 'Any de les fronteres'],
    ['Tutti i siti, paese per paese', 'All sites, country by country', 'Todos los sitios, país por país', 'Tous les sites, pays par pays', 'Tots els jaciments, país per país'],
    ['Una pagina semplice per ogni sito con un testo, divisa per paese', 'A simple page for each site that has a description, sorted by country', 'Una página sencilla para cada sitio con texto, ordenada por país', 'Une page simple pour chaque site avec un texte, classée par pays', 'Una pàgina senzilla per a cada jaciment amb text, ordenada per país'],
    ['Confini nell\'anno', 'Borders in', 'Fronteras en', 'Frontières en', 'Fronteres l\'any'],
    ['Indietro di 10 anni', 'Back 10 years', '10 años atrás', '10 ans en arrière', '10 anys enrere'],
    ['Avanti di 10 anni', 'Forward 10 years', '10 años adelante', '10 ans en avant', '10 anys endavant'],
    ['{n} stati e popoli in quest\'anno', '{n} states and peoples in this year', '{n} estados y pueblos en este año', '{n} États et peuples cette année-là', 'Estats i pobles en aquest any: {n}'],
    ['Per quest\'anno l\'archivio non ha confini.', 'The database has no borders for this year.', 'Para este año el archivo no tiene fronteras.', 'Pour cette année, la base n\'a pas de frontières.', 'Per a aquest any l\'arxiu no té fronteres.'],
    ['Non riesco a scaricare i confini: controlla la rete e riprova.', 'I can\'t download the borders: check your connection and try again.', 'No consigo descargar las fronteras: comprueba la conexión y vuelve a intentarlo.', 'Impossible de télécharger les frontières : vérifiez la connexion et réessayez.', 'No s\'han pogut baixar les fronteres: comprova la connexió i torna-ho a provar.'],
    ['Nome nell\'archivio: {nome}', 'Name in the database: {nome}', 'Nombre en el archivo: {nome}', 'Nom dans la base : {nome}', 'Nom a l\'arxiu: {nome}'],
    ['Nell\'archivio dal {da} al {a}', 'In the database from {da} to {a}', 'En el archivo desde {da} hasta {a}', 'Dans la base de {da} à {a}', 'A l\'arxiu des del {da} fins al {a}'],
    ['Questi confini: dal {da} al {a}', 'These borders: from {da} to {a}', 'Estas fronteras: desde {da} hasta {a}', 'Ces frontières : de {da} à {a}', 'Aquestes fronteres: des del {da} fins al {a}'],
    ['Confini approssimati, una delle ricostruzioni possibili. Fonte: Cliopatria (Seshat, CC BY 4.0)', 'Approximate borders, one of the possible reconstructions. Source: Cliopatria (Seshat, CC BY 4.0)', 'Fronteras aproximadas, una de las reconstrucciones posibles. Fuente: Cliopatria (Seshat, CC BY 4.0)', 'Frontières approximatives, une des reconstitutions possibles. Source : Cliopatria (Seshat, CC BY 4.0)', 'Fronteres aproximades, una de les reconstruccions possibles. Font: Cliopatria (Seshat, CC BY 4.0)'],
    ['Imperi e regni: {fonte} (Seshat; Bennett et al. 2025, CC BY 4.0), disegno semplificato', 'Empires and kingdoms: {fonte} (Seshat; Bennett et al. 2025, CC BY 4.0), simplified drawing', 'Imperios y reinos: {fonte} (Seshat; Bennett et al. 2025, CC BY 4.0), dibujo simplificado', 'Empires et royaumes : {fonte} (Seshat ; Bennett et al. 2025, CC BY 4.0), tracé simplifié', 'Imperis i regnes: {fonte} (Seshat; Bennett et al. 2025, CC BY 4.0), dibuix simplificat'],
    ['Si apre GitHub: serve un account gratuito e la segnalazione sarà pubblica. Grazie!', 'Opens GitHub: you need a free account and the report will be public. Thank you!', 'Se abre GitHub: hace falta una cuenta gratuita y el aviso será público. ¡Gracias!', 'Ouvre GitHub : il faut un compte gratuit et le signalement sera public. Merci !', 'S\'obre GitHub: cal un compte gratuït i l\'avís serà públic. Gràcies!'],
    ['Errore nella scheda: {nome}', 'Mistake in the page: {nome}', 'Error en la ficha: {nome}', 'Erreur dans la fiche : {nome}', 'Error a la fitxa: {nome}'],
    ['Luogo: {nome}', 'Place: {nome}', 'Lugar: {nome}', 'Lieu : {nome}', 'Lloc: {nome}'],
    ['Che cosa è sbagliato? (nome, posizione, data, tipo, testo, foto…)', 'What is wrong? (name, position, date, type, text, photo…)', '¿Qué está mal? (nombre, posición, fecha, tipo, texto, foto…)', 'Qu\'est-ce qui est faux ? (nom, position, date, type, texte, photo…)', 'Què és incorrecte? (nom, posició, data, tipus, text, foto…)'],
    ['Qual è il dato giusto, e dove lo hai letto? (se lo sai)', 'What is the right information, and where did you read it? (if you know)', '¿Cuál es el dato correcto y dónde lo has leído? (si lo sabes)', 'Quelle est la bonne information, et où l\'avez-vous lue ? (si vous le savez)', 'Quina és la dada correcta i on l\'has llegida? (si ho saps)'],
    ['Si apre la tua app di posta con una mail già pronta per chi cura l\'Atlante. Grazie!', 'Opens your mail app with a ready-made email to the people who look after the Atlas. Thank you!', 'Se abre tu aplicación de correo con un mensaje ya preparado para quienes cuidan el Atlas. ¡Gracias!', 'Ouvre votre messagerie avec un e-mail déjà prêt pour les personnes qui s\'occupent de l\'Atlas. Merci !', 'S\'obre la teva aplicació de correu amb un missatge ja preparat per a qui té cura de l\'Atles. Gràcies!'],
    ['Segnala su GitHub', 'Report on GitHub', 'Señalar en GitHub', 'Signaler sur GitHub', 'Informa\'n a GitHub'],
    ['Posizione approssimata: gli archivi segnano {n} luoghi in questo stesso punto, che indica solo la zona.', 'Approximate position: the databases put {n} places on this very spot, which only shows the area.', 'Posición aproximada: los archivos sitúan {n} lugares en este mismo punto, que solo indica la zona.', 'Position approximative : les bases de données placent {n} lieux sur ce même point, qui n\'indique que la zone.', 'Posició aproximada: els arxius situen {n} llocs en aquest mateix punt, que només indica la zona.'],
    ['Posizione approssimata: gli archivi danno le coordinate solo a grandi linee (circa {km} km).', 'Approximate location: the databases give only rough coordinates (about {km} km).', 'Posición aproximada: los archivos dan las coordenadas solo a grandes rasgos (aprox. {km} km).', 'Position approximative : les bases de données ne donnent que des coordonnées approximatives (environ {km} km).', 'Posició aproximada: els arxius només donen les coordenades a grans trets (aproximadament {km} km).'],
    ['Non riesco a scaricare i dati degli studiosi per questo sito: controlla la rete e riapri la scheda.', 'I can\'t download the scholars\' data for this site: check your connection and open the page again.', 'No consigo descargar los datos de los especialistas sobre este sitio: comprueba la conexión y vuelve a abrir la ficha.', 'Impossible de télécharger les données des spécialistes pour ce site : vérifiez la connexion et rouvrez la fiche.', 'No s\'han pogut baixar les dades dels especialistes d\'aquest jaciment: comprova la connexió i torna a obrir la fitxa.'],
    ['Non riesco a scaricare l\'elenco dei siti degli studiosi: controlla la rete e riprova.', 'I can\'t download the list of sites in the scholars\' archives: check your connection and try again.', 'No consigo descargar la lista de sitios de los especialistas: comprueba la conexión y vuelve a intentarlo.', 'Impossible de télécharger la liste des sites des spécialistes : vérifiez la connexion et réessayez.', 'No s\'ha pogut baixar la llista de jaciments dels especialistes: comprova la connexió i torna-ho a provar.'],
    ['Luogo del mondo antico registrato da Pleiades, l\'archivio dei luoghi antichi curato da università e studiosi. Che cosa ne sappiamo è qui sotto, in «Cosa dicono gli studiosi».', 'A place of the ancient world recorded by Pleiades, the gazetteer of ancient places run by universities and scholars. What we know about it is below, under “What scholars say”.', 'Lugar del mundo antiguo registrado por Pleiades, el archivo de lugares antiguos mantenido por universidades y estudiosos. Lo que sabemos está aquí abajo, en «Qué dicen los especialistas».', 'Lieu du monde antique enregistré par Pleiades, le répertoire des lieux antiques tenu par des universités et des chercheurs. Ce que l\'on en sait est ci-dessous, dans « Ce que disent les chercheurs ».', 'Lloc del món antic registrat per Pleiades, l\'arxiu de llocs antics mantingut per universitats i estudiosos. El que se\'n sap és aquí sota, a «Què diuen els especialistes».'],
    ['Scheda breve con i dati di Pleiades (licenza CC BY 3.0).', 'Short page with data from Pleiades (CC BY 3.0 licence).', 'Ficha breve con los datos de Pleiades (licencia CC BY 3.0).', 'Fiche courte avec les données de Pleiades (licence CC BY 3.0).', 'Fitxa breu amb les dades de Pleiades (llicència CC BY 3.0).'],
    ['Apri su Pleiades', 'Open in Pleiades', 'Abrir en Pleiades', 'Ouvrir dans Pleiades', 'Obre a Pleiades'],
    ['Link copiato', 'Link copied', 'Enlace copiado', 'Lien copié', 'Enllaç copiat'],
    ['Non riesco a copiare il link', 'The link could not be copied', 'No se ha podido copiar el enlace', 'Impossible de copier le lien', 'No s\'ha pogut copiar l\'enllaç'],
    ['Sito ufficiale', 'Official website', 'Sitio oficial', 'Site officiel', 'Lloc web oficial'],
    ['Si apre in una nuova scheda: {indirizzo}', 'Opens in a new tab: {indirizzo}', 'Se abre en una pestaña nueva: {indirizzo}', 'S\'ouvre dans un nouvel onglet : {indirizzo}', 'S\'obre en una pestanya nova: {indirizzo}'],
    ['Foto precedente', 'Previous photo', 'Foto anterior', 'Photo précédente', 'Foto anterior'],
    ['Foto successiva', 'Next photo', 'Foto siguiente', 'Photo suivante', 'Foto següent'],
    ['Autore e licenza', 'Author and licence', 'Autor y licencia', 'Auteur et licence', 'Autor i llicència'],
    ['Fotografia di {nome}', 'Photograph of {nome}', 'Fotografía de {nome}', 'Photographie de {nome}', 'Fotografia de {nome}'],
    /* «Fonti e licenze»: le righe dei pezzi nuovi (24/12/2026) */
    ["guide di viaggio in «Tutto su questo posto»", "travel guides in “Everything about this place”", "guías de viaje en «Todo sobre este lugar»", "guides de voyage dans « Tout sur ce lieu »", "guies de viatge a «Tot sobre aquest lloc»"],
    ["previsioni del tempo in «Tutto su questo posto»", "weather forecasts in “Everything about this place”", "previsión del tiempo en «Todo sobre este lugar»", "prévisions météo dans « Tout sur ce lieu »", "previsió del temps a «Tot sobre aquest lloc»"],
    ["solo collegamenti in «Tutto su questo posto»", "links only, in “Everything about this place”", "solo enlaces, en «Todo sobre este lugar»", "uniquement des liens, dans « Tout sur ce lieu »", "només enllaços, a «Tot sobre aquest lloc»"],
    ["luoghi «Nei dintorni, dagli altri atlanti»", "places “Nearby, from the other atlases”", "lugares «En los alrededores, de los otros atlas»", "lieux « Dans les environs, d'après les autres atlas »", "llocs «Als voltants, dels altres atles»"],
    ["CC BY 4.0; gratuito solo per uso non commerciale", "CC BY 4.0; free for non-commercial use only", "CC BY 4.0; gratuito solo para uso no comercial", "CC BY 4.0 ; gratuit uniquement pour un usage non commercial", "CC BY 4.0; gratuït només per a ús no comercial"],
    ["nessun contenuto ripreso", "no content reused", "no se reutiliza ningún contenido", "aucun contenu repris", "no es reutilitza cap contingut"],
    ["Gli altri atlanti della serie", "The other atlases in the series", "Los otros atlas de la serie", "Les autres atlas de la série", "Els altres atles de la sèrie"],
    ["dati propri della serie", "the series' own data", "datos propios de la serie", "données propres à la série", "dades pròpies de la sèrie"],
    /* collegamenti.js (pezzo comune del Metodo Atlanti, 24/12/2026) */
    ["Scopri di più su", "Find out more on", "Descubre más en", "En savoir plus sur", "Descobreix-ne més a"],
    ["Natura intorno (iNaturalist)", "Nature nearby (iNaturalist)", "Naturaleza cercana (iNaturalist)", "Nature aux alentours (iNaturalist)", "Natura del voltant (iNaturalist)"],
    ["Correggi alla fonte", "Correct it at the source", "Corrígelo en la fuente", "Corriger à la source", "Corregeix-ho a la font"],
    ["Chiunque può migliorare questi archivi liberi: al prossimo aggiornamento mensile la correzione arriva anche qui.", "Anyone can improve these free archives: with the next monthly update, the correction will reach this atlas too.", "Cualquiera puede mejorar estos archivos libres: con la próxima actualización mensual la corrección llega también aquí.", "Tout le monde peut améliorer ces archives libres : à la prochaine mise à jour mensuelle, la correction arrive aussi ici.", "Tothom pot millorar aquests arxius lliures: la correcció també arribarà aquí amb l'actualització mensual següent."],
    ["Chiunque può migliorare questi archivi liberi: la correzione serve a tutti quelli che li usano.", "Anyone can improve these free archives: a correction there helps everyone who uses them.", "Cualquiera puede mejorar estos archivos libres: la corrección sirve a todos los que los usan.", "Tout le monde peut améliorer ces archives libres : la correction sert à tous ceux qui les utilisent.", "Tothom pot millorar aquests arxius lliures: la correcció serveix a tothom qui els fa servir."],
    ["Spaziatura ampia", "Wide spacing", "Espaciado amplio", "Espacement large", "Espaiat ampli"],
    /* affidabilita.js (pezzo comune del Metodo Atlanti, 24/12/2026) */
    ["Scheda completa al {p}%", "Entry {p}% complete", "Ficha completa al {p} %", "Fiche complète à {p} %", "Completesa de la fitxa: {p} %"],
    ["1 fonte", "1 source", "1 fuente", "1 source", "1 font"],
    ["{n} fonti", "{n} sources", "{n} fuentes", "{n} sources", "{n} fonts"],
    ["controllata il {d}", "checked on {d}", "revisada el {d}", "vérifiée le {d}", "última revisió: {d}"],
    ["riletta a mano", "reviewed by hand", "revisada a mano", "relue à la main", "revisada a mà"],
    ["Quanto è completa la scheda, da quante fonti viene e quando è stata controllata", "How complete the entry is, how many sources it comes from and when it was checked", "Lo completa que está la ficha, de cuántas fuentes viene y cuándo se revisó", "À quel point la fiche est complète, de combien de sources elle vient et quand elle a été vérifiée", "Fins a quin punt és completa la fitxa, de quantes fonts prové i quan es va revisar"],
    ["Affidabilità alta", "High reliability", "Fiabilidad alta", "Fiabilité élevée", "Fiabilitat alta"],
    ["Affidabilità media", "Medium reliability", "Fiabilidad media", "Fiabilité moyenne", "Fiabilitat mitjana"],
    ["Affidabilità bassa", "Low reliability", "Fiabilidad baja", "Fiabilité faible", "Fiabilitat baixa"],
    /* ricordi.js e avvertenze.js (pezzi comuni del Metodo Atlanti, 26/12/2026): scritte uguali al modello */
    ["I miei ricordi", "My keepsakes", "Mis recuerdos", "Mes souvenirs", "Els meus records"],
    ["Preferiti, note, viaggi e album stanno solo su questo dispositivo, che può anche cancellarli. Salva ogni tanto una copia.", "Favourites, notes, trips and album are kept only on this device, which may also delete them. Save a copy now and then.", "Los favoritos, las notas, los viajes y el álbum están solo en este dispositivo, que también puede borrarlos. Guarda una copia de vez en cuando.", "Les favoris, les notes, les voyages et l'album ne sont que sur cet appareil, qui peut aussi les effacer. Enregistrez une copie de temps en temps.", "Els preferits, les notes, els viatges i l'àlbum només són en aquest dispositiu, que també els pot esborrar. Desa'n una còpia de tant en tant."],
    ["Salva una copia", "Save a copy", "Guardar una copia", "Enregistrer une copie", "Desa una còpia"],
    ["Ripristina da una copia", "Restore from a copy", "Restaurar desde una copia", "Restaurer depuis une copie", "Restaura des d'una còpia"],
    ["Ultima copia: {data}.", "Last copy: {data}.", "Última copia: {data}.", "Dernière copie : {data}.", "Última còpia: {data}."],
    ["Non hai ancora salvato una copia.", "You haven't saved a copy yet.", "Todavía no has guardado ninguna copia.", "Vous n'avez pas encore enregistré de copie.", "Encara no has desat cap còpia."],
    ["Non c'è ancora niente da salvare.", "There is nothing to save yet.", "Todavía no hay nada que guardar.", "Il n'y a encore rien à enregistrer.", "Encara no hi ha res per desar."],
    ["Copia pronta: tieni il file in un posto sicuro.", "Copy ready: keep the file in a safe place.", "Copia lista: guarda el archivo en un lugar seguro.", "Copie prête : gardez le fichier en lieu sûr.", "Còpia a punt: guarda el fitxer en un lloc segur."],
    ["Copia non salvata.", "Copy not saved.", "Copia no guardada.", "Copie non enregistrée.", "No s'ha desat la còpia."],
    ["Questo file non è una copia dei ricordi.", "This file is not a copy of your keepsakes.", "Este archivo no es una copia de los recuerdos.", "Ce fichier n'est pas une copie des souvenirs.", "Aquest fitxer no és una còpia dels records."],
    ["Questa copia viene da una versione più nuova: aggiorna l'atlante e riprova.", "This copy comes from a newer version: update the atlas and try again.", "Esta copia es de una versión más reciente: actualiza el atlas y vuelve a intentarlo.", "Cette copie vient d'une version plus récente : mettez l'atlas à jour et réessayez.", "Aquesta còpia és d'una versió més nova: actualitza l'atles i torna-ho a provar."],
    ["Questa copia è di un altro atlante: aprila lì.", "This copy belongs to another atlas: open it there.", "Esta copia es de otro atlas: ábrela allí.", "Cette copie vient d'un autre atlas : ouvrez-la là-bas.", "Aquesta còpia és d'un altre atles: obre-la allà."],
    ["In questa copia non c'è niente da ripristinare.", "There is nothing to restore in this copy.", "En esta copia no hay nada que restaurar.", "Il n'y a rien à restaurer dans cette copie.", "En aquesta còpia no hi ha res per restaurar."],
    ["La memoria del dispositivo è piena: non ho cambiato niente.", "The device's memory is full: nothing has been changed.", "La memoria del dispositivo está llena: no se ha cambiado nada.", "La mémoire de l'appareil est pleine : rien n'a été modifié.", "La memòria del dispositiu és plena: no s'ha canviat res."],
    ["Ricordi ripristinati.", "Keepsakes restored.", "Recuerdos restaurados.", "Souvenirs restaurés.", "S'han restaurat els records."],
    ["Dove erano diversi ho tenuto quelli di questo dispositivo: {n}.", "Where they differed, the ones on this device were kept: {n}.", "Donde eran distintos, se han conservado los de este dispositivo: {n}.", "En cas de différence, ceux de cet appareil ont été conservés : {n}.", "On eren diferents, s'han conservat els d'aquest dispositiu: {n}."],
    ["Prima di andare", "Before you go", "Antes de ir", "Avant d'y aller", "Abans d'anar-hi"],
    ["Orari, accessi e condizioni possono cambiare: controlla prima di partire e rispetta i divieti del posto.", "Opening times, access and conditions may change: check before you set off and respect local restrictions.", "Los horarios, los accesos y las condiciones pueden cambiar: compruébalos antes de salir y respeta las prohibiciones del lugar.", "Les horaires, les accès et les conditions peuvent changer : vérifiez avant de partir et respectez les interdictions sur place.", "Els horaris, els accessos i les condicions poden canviar: comprova-ho abans de sortir i respecta les prohibicions del lloc."],
    ["Non scavare e non portare via niente. Se trovi un reperto, lascialo dov'è e avvisa le autorità.", "Do not dig and do not take anything away. If you find an artefact, leave it where it is and tell the authorities.", "No excaves ni te lleves nada. Si encuentras un resto arqueológico, déjalo donde está y avisa a las autoridades.", "Ne creusez pas et n'emportez rien. Si vous trouvez un objet ancien, laissez-le sur place et prévenez les autorités.", "No excavis ni t'enduguis res. Si trobes una resta arqueològica, deixa-la on és i avisa les autoritats."],
    ["Guarda gli animali da lontano: non toccarli, non dare loro da mangiare e non avvicinarti a nidi e tane.", "Watch animals from a distance: do not touch or feed them, and keep away from nests and dens.", "Observa los animales de lejos: no los toques, no les des de comer y no te acerques a nidos ni madrigueras.", "Observez les animaux de loin : ne les touchez pas, ne les nourrissez pas et n'approchez pas des nids ni des terriers.", "Observa els animals de lluny: no els toquis, no els donis menjar i no t'acostis als nius ni als caus."],
    ["L'atlante non sostituisce un corso, un brevetto o una guida del posto. Prima di entrare in acqua chiedi le condizioni a un centro immersioni.", "The atlas is no substitute for a course, a certification or a local guide. Before entering the water, ask a dive centre about conditions.", "El atlas no sustituye un curso, una titulación ni un guía local. Antes de entrar en el agua, pregunta por las condiciones en un centro de buceo.", "L'atlas ne remplace ni une formation, ni un brevet, ni un guide local. Avant de vous mettre à l'eau, renseignez-vous sur les conditions auprès d'un centre de plongée.", "L'atles no substitueix un curs, una titulació ni un guia local. Abans d'entrar a l'aigua, pregunta per les condicions en un centre de busseig."],
    ["L'alcol fa male alla salute. Solo per chi ha l'età legale per bere; mai prima di guidare o in gravidanza.", "Alcohol is harmful to health. Only for people of legal drinking age; never before driving or during pregnancy.", "El alcohol es perjudicial para la salud. Solo para quienes tienen la edad legal para beber; nunca antes de conducir ni durante el embarazo.", "L'alcool nuit à la santé. Réservé aux personnes ayant l'âge légal pour en boire ; jamais avant de conduire ni pendant la grossesse.", "L'alcohol és perjudicial per a la salut. Només per a qui té l'edat legal per beure; mai abans de conduir ni durant l'embaràs."],
    ["Posizione volutamente imprecisa: per proteggere questo luogo si mostra solo la zona, entro circa {km} km.", "Deliberately imprecise location: to protect this place only the area is shown, within about {km} km.", "Ubicación imprecisa a propósito: para proteger este lugar solo se muestra la zona, en un radio de unos {km} km.", "Position volontairement imprécise : pour protéger ce lieu, seule la zone est indiquée, dans un rayon d'environ {km} km.", "Ubicació imprecisa expressament: per protegir aquest lloc només se'n mostra la zona, en un radi d'uns {km} km."],
    /* viaggio.js (pezzo comune del Metodo Atlanti, 24/12/2026) */
    ["Il mio viaggio", "My trip", "Mi viaje", "Mon voyage", "El meu viatge"],
    ["Aggiungi al viaggio", "Add to trip", "Añadir al viaje", "Ajouter au voyage", "Afegeix al viatge"],
    ["Togli dal viaggio", "Remove from trip", "Quitar del viaje", "Retirer du voyage", "Treu del viatge"],
    ["Il viaggio può avere al massimo {n} tappe.", "A trip can have at most {n} stops.", "Un viaje puede tener como máximo {n} paradas.", "Un voyage peut compter au maximum {n} étapes.", "Un viatge pot tenir com a màxim {n} parades."],
    ["Nessuna tappa per ora: apri una scheda e tocca «Aggiungi al viaggio».", "No stops yet: open a card and tap “Add to trip”.", "Todavía no hay paradas: abre una ficha y toca «Añadir al viaje».", "Aucune étape pour l'instant : ouvrez une fiche et touchez « Ajouter au voyage ».", "Encara no hi ha parades: obre una fitxa i toca «Afegeix al viatge»."],
    ["Le tappe restano solo su questo dispositivo.", "Stops stay only on this device.", "Las paradas se quedan solo en este dispositivo.", "Les étapes restent uniquement sur cet appareil.", "Les parades només es queden en aquest dispositiu."],
    ["Tappe nel viaggio: {n}", "Stops in the trip: {n}", "Paradas del viaje: {n}", "Étapes du voyage : {n}", "Parades del viatge: {n}"],
    ["Sposta prima", "Move earlier", "Mover antes", "Déplacer avant", "Mou amunt"],
    ["Sposta dopo", "Move later", "Mover después", "Déplacer après", "Mou avall"],
    ["Tappe: {n} · circa {km} in linea d'aria (su strada saranno di più).", "Stops: {n} · about {km} as the crow flies (more by road).", "Paradas: {n} · unos {km} en línea recta (por carretera serán más).", "Étapes : {n} · environ {km} à vol d'oiseau (davantage par la route).", "Parades: {n} · aproximadament {km} en línia recta (per carretera n'hi haurà més)."],
    ["Percorso più breve", "Shortest route", "Ruta más corta", "Itinéraire le plus court", "Ruta més curta"],
    ["Percorso riordinato: da {a} a {b} in linea d'aria.", "Route reordered: from {a} to {b} as the crow flies.", "Ruta reordenada: de {a} a {b} en línea recta.", "Itinéraire réorganisé : de {a} à {b} à vol d'oiseau.", "Ruta reordenada: de {a} a {b} en línia recta."],
    ["L'ordine era già il più breve che ho trovato.", "The order was already the shortest I could find.", "El orden ya era el más corto que he encontrado.", "L'ordre était déjà le plus court que j'ai trouvé.", "L'ordre ja era el més curt que s'ha trobat."],
    ["Condividi il viaggio", "Share the trip", "Compartir el viaje", "Partager le voyage", "Comparteix el viatge"],
    ["Collegamento copiato: chi lo apre vede le stesse tappe.", "Link copied: whoever opens it sees the same stops.", "Enlace copiado: quien lo abra verá las mismas paradas.", "Lien copié : qui l'ouvre voit les mêmes étapes.", "Enllaç copiat: qui l'obri veurà les mateixes parades."],
    ["Stampa", "Print", "Imprimir", "Imprimer", "Imprimeix"],
    ["Svuota", "Clear", "Vaciar", "Vider", "Buida"],
    ["Togliere tutte le tappe dal viaggio?", "Remove all stops from the trip?", "¿Quitar todas las paradas del viaje?", "Retirer toutes les étapes du voyage ?", "Vols treure totes les parades del viatge?"],
    ["Navigatore", "Navigation", "Navegador", "Navigation", "Navegador GPS"],
    ["Parti da dove sono", "Start from where I am", "Salir desde donde estoy", "Partir d'où je suis", "Surt des de la teva ubicació"],
    ["Google Maps: tratto {n} (tappe {da}–{a})", "Google Maps: leg {n} (stops {da}–{a})", "Google Maps: tramo {n} (paradas {da}–{a})", "Google Maps : tronçon {n} (étapes {da}–{a})", "Google Maps: tram {n} (parades {da}–{a})"],
    ["qui", "here", "aquí", "ici", "aquí"],
    ["Apri in {app}", "Open in {app}", "Abrir en {app}", "Ouvrir dans {app}", "Obre a {app}"],
    ["Google Maps accetta al massimo 9 tappe intermedie per percorso: il viaggio è diviso in tratti da aprire uno dopo l'altro.", "Google Maps accepts at most 9 intermediate stops per route: the trip is split into legs to open one after another.", "Google Maps acepta como máximo 9 paradas intermedias por ruta: el viaje se divide en tramos que se abren uno tras otro.", "Google Maps accepte au maximum 9 étapes intermédiaires par itinéraire : le voyage est divisé en tronçons à ouvrir l'un après l'autre.", "Google Maps accepta com a màxim 9 parades intermèdies per ruta: el viatge es divideix en trams que s'obren l'un rere l'altre."],
    ["Waze non accetta tappe multiple: porta solo alla prima.", "Waze does not accept multiple stops: it only takes you to the first one.", "Waze no acepta varias paradas: solo te lleva a la primera.", "Waze n'accepte pas plusieurs étapes : il vous mène seulement à la première.", "Waze no accepta diverses parades: només et porta a la primera."],
    ["Con il telefono collegato all'auto, il percorso compare da solo in CarPlay o Android Auto.", "With the phone connected to the car, the route appears on its own in CarPlay or Android Auto.", "Con el teléfono conectado al coche, la ruta aparece sola en CarPlay o Android Auto.", "Avec le téléphone connecté à la voiture, l'itinéraire apparaît tout seul dans CarPlay ou Android Auto.", "Amb el telèfon connectat al cotxe, la ruta apareix sola a CarPlay o Android Auto."],
    ["Orologi e app sportive", "Watches and sports apps", "Relojes y apps deportivas", "Montres et applis sportives", "Rellotges i aplicacions esportives"],
    ["Scarica il percorso (GPX)", "Download the route (GPX)", "Descargar la ruta (GPX)", "Télécharger l'itinéraire (GPX)", "Baixa la ruta (GPX)"],
    ["Il file GPX si apre con Garmin, Suunto, Coros, Polar, Wahoo, Komoot e Strava; da lì va sull'orologio.", "The GPX file opens in Garmin, Suunto, Coros, Polar, Wahoo, Komoot and Strava; from there it goes to the watch.", "El archivo GPX se abre con Garmin, Suunto, Coros, Polar, Wahoo, Komoot y Strava; desde ahí pasa al reloj.", "Le fichier GPX s'ouvre avec Garmin, Suunto, Coros, Polar, Wahoo, Komoot et Strava ; de là, il passe sur la montre.", "El fitxer GPX s'obre amb Garmin, Suunto, Coros, Polar, Wahoo, Komoot i Strava; des d'allà passa al rellotge."],
    ["Calendario", "Calendar", "Calendario", "Calendrier", "Calendari"],
    ["Primo giorno", "First day", "Primer día", "Premier jour", "Primer dia"],
    ["Giorni", "Days", "Días", "Jours", "Dies"],
    ["Aggiungi al calendario (.ics)", "Add to calendar (.ics)", "Añadir al calendario (.ics)", "Ajouter au calendrier (.ics)", "Afegeix al calendari (.ics)"],
    ["Con un giorno solo, le tappe stanno tutte nella descrizione; con più giorni, un evento per giorno.", "With a single day, all stops go in the description; with more days, one event per day.", "Con un solo día, todas las paradas van en la descripción; con más días, un evento por día.", "Avec un seul jour, toutes les étapes sont dans la description ; avec plusieurs jours, un événement par jour.", "Amb un sol dia, totes les parades van a la descripció; amb més dies, un esdeveniment per dia."],
    ["Giorno {n} di {tot}", "Day {n} of {tot}", "Día {n} de {tot}", "Jour {n} sur {tot}", "Dia {n}/{tot}"],
    ["File pronto: lo trovi tra i download.", "File ready: you'll find it in your downloads.", "Archivo listo: lo encontrarás en las descargas.", "Fichier prêt : vous le trouverez dans les téléchargements.", "Fitxer a punt: el trobaràs a les baixades."],
    ["Un viaggio condiviso con te", "A trip shared with you", "Un viaje compartido contigo", "Un voyage partagé avec vous", "Un viatge compartit amb tu"],
    ["Usa questo viaggio", "Use this trip", "Usar este viaje", "Utiliser ce voyage", "Fes servir aquest viatge"],
    ["Aggiungilo al mio viaggio", "Add it to my trip", "Añadirlo a mi viaje", "L'ajouter à mon voyage", "Afegeix-lo al meu viatge"],
    ["No, grazie", "No, thanks", "No, gracias", "Non, merci", "No, gràcies"],
    ["Fatto: le tappe sono nel tuo viaggio.", "Done: the stops have been added to your trip.", "Hecho: las paradas están en tu viaje.", "C'est fait : les étapes sont dans votre voyage.", "Fet: les parades són al teu viatge."],
    /* ponte.js (pezzo comune del Metodo Atlanti, 24/12/2026) */
    ["Nei dintorni, dagli altri atlanti", "Nearby, from the other atlases", "En los alrededores, de los otros atlas", "Dans les environs, d'après les autres atlas", "Als voltants, dels altres atles"],
    ["Si apre nell'{atlante}", "Opens in the {atlante}", "Se abre en el {atlante}", "S'ouvre dans l'{atlante}", "S'obre a l'{atlante}"],
    ["1 voce entro {km} km", "1 entry within {km} km", "1 entrada a menos de {km} km", "1 fiche à moins de {km} km", "1 fitxa a menys de {km} km"],
    ["{n} voci entro {km} km", "{n} entries within {km} km", "{n} entradas a menos de {km} km", "{n} fiches à moins de {km} km", "{n} fitxes a menys de {km} km"],
    ["La più vicina: {nome}, a {distanza}", "The nearest: {nome}, {distanza} away", "La más cercana: {nome}, a {distanza}", "La plus proche : {nome}, à {distanza}", "La més propera: {nome}, a {distanza}"],
    ["Disponibile nell'{atlante}", "Available in the {atlante}", "Disponible en el {atlante}", "Disponible dans l'{atlante}", "Disponible a l'{atlante}"],
    ["Offerta: 3 atlanti al prezzo di 2", "Offer: 3 atlases for the price of 2", "Oferta: 3 atlas por el precio de 2", "Offre : 3 atlas pour le prix de 2", "Oferta: 3 atles pel preu de 2"],
    /* posto.js (pezzo comune del Metodo Atlanti, 24/12/2026) */
    ["Tutto su questo posto", "Everything about this place", "Todo sobre este lugar", "Tout sur ce lieu", "Tot sobre aquest lloc"],
    ["Sto cercando…", "Searching…", "Buscando…", "Recherche en cours…", "S'està cercant…"],
    ["Per questo posto non ho trovato altro.", "I found nothing else about this place.", "No he encontrado nada más sobre este lugar.", "Je n'ai rien trouvé d'autre sur ce lieu.", "No s'ha trobat res més sobre aquest lloc."],
    ["Guida di viaggio", "Travel guide", "Guía de viaje", "Guide de voyage", "Guia de viatge"],
    ["in inglese", "in English", "en inglés", "en anglais", "en anglès"],
    ["Leggi la guida su Wikivoyage", "Read the guide on Wikivoyage", "Lee la guía en Wikiviajes", "Lire le guide sur Wikivoyage", "Llegeix la guia a Wikivoyage"],
    ["Meteo dei prossimi giorni", "Weather for the next few days", "El tiempo de los próximos días", "Météo des prochains jours", "El temps dels dies vinents"],
    ["Oggi", "Today", "Hoy", "Aujourd'hui", "Avui"],
    ["Previsioni di Open-Meteo", "Forecast by Open-Meteo", "Previsión de Open-Meteo", "Prévisions d'Open-Meteo", "Previsió d'Open-Meteo"],
    ["Probabilità di pioggia", "Chance of rain", "Probabilidad de lluvia", "Probabilité de pluie", "Probabilitat de pluja"],
    ["Sereno", "Clear", "Despejado", "Ciel dégagé", "Serè"],
    ["Poco nuvoloso", "Partly cloudy", "Poco nuboso", "Peu nuageux", "Poc ennuvolat"],
    ["Nuvoloso", "Cloudy", "Nublado", "Nuageux", "Ennuvolat"],
    ["Nebbia", "Fog", "Niebla", "Brouillard", "Boira"],
    ["Pioviggine", "Drizzle", "Llovizna", "Bruine", "Plugim"],
    ["Pioggia", "Rain", "Lluvia", "Pluie", "Pluja"],
    ["Neve", "Snow", "Nieve", "Neige", "Neu"],
    ["Rovesci", "Showers", "Chubascos", "Averses", "Xàfecs"],
    ["Temporale", "Thunderstorm", "Tormenta", "Orage", "Tempesta"],
    ["Accessibile in sedia a rotelle", "Wheelchair accessible", "Accesible en silla de ruedas", "Accessible en fauteuil roulant", "Accessible amb cadira de rodes"],
    ["Accessibile in sedia a rotelle con aiuto", "Wheelchair accessible with help", "Accesible en silla de ruedas con ayuda", "Accessible en fauteuil roulant avec aide", "Accessible amb cadira de rodes amb ajuda"],
    ["Non accessibile in sedia a rotelle", "Not wheelchair accessible", "No accesible en silla de ruedas", "Non accessible en fauteuil roulant", "No accessible amb cadira de rodes"],
    ["secondo Wikidata", "according to Wikidata", "según Wikidata", "selon Wikidata", "segons Wikidata"],
    ["Specie osservate nei dintorni", "Species seen nearby", "Especies observadas en los alrededores", "Espèces observées aux alentours", "Espècies observades als voltants"],
    ["Tutte le osservazioni su iNaturalist", "All observations on iNaturalist", "Todas las observaciones en iNaturalist", "Toutes les observations sur iNaturalist", "Totes les observacions a iNaturalist"],
    ["Foto a livello strada", "Street-level photos", "Fotos a pie de calle", "Photos au niveau de la rue", "Fotos a peu de carrer"],
    ["Oggetti dei musei", "Museum objects", "Objetos de museos", "Objets de musées", "Objectes de museus"],
    ["Cerca «{nome}» su Europeana", "Search for “{nome}” on Europeana", "Busca «{nome}» en Europeana", "Rechercher « {nome} » sur Europeana", "Cerca «{nome}» a Europeana"],
    ["Webcam dal vivo nei dintorni", "Live webcams nearby", "Cámaras web en directo en los alrededores", "Webcams en direct aux alentours", "Càmeres web en directe als voltants"],
    ["Mappa delle webcam su Windy", "Webcam map on Windy", "Mapa de cámaras web en Windy", "Carte des webcams sur Windy", "Mapa de càmeres web a Windy"],
    /* giochi.js: aspetta i dati se il gioco si apre subito (pezzo comune, 24/12/2026) */
    ['Un attimo: sto caricando i dati…', 'Just a moment: loading the data…', 'Un momento: estoy cargando los datos…', 'Un instant : je charge les données…', 'Un moment: s\'estan carregant les dades…'],
    /* «Con i mezzi pubblici» di portami.js (pezzo comune, punto 38, 24/12/2026) */
    ['Con i mezzi pubblici', 'By public transport', 'En transporte público', 'En transports en commun', 'En transport públic'],
    ['Indicazioni con i mezzi pubblici in {app}', 'Public transport directions in {app}', 'Indicaciones en transporte público en {app}', 'Itinéraire en transports en commun dans {app}', 'Indicacions en transport públic a {app}'],
    /* autore e licenza sotto le foto e pagina «Fonti e licenze» (punti 16 e 29 del controllo dei 43 punti, 24/12/2026) */
    ['Autore: {autore}', 'Author: {autore}', 'Autor: {autore}', 'Auteur : {autore}', 'Autor: {autore}'],
    ['Fonti e licenze', 'Sources and licences', 'Fuentes y licencias', 'Sources et licences', 'Fonts i llicències'],
    ['Da dove vengono i dati, le immagini e i programmi dell\'Atlante, con la licenza di ciascuno.', 'Where the Atlas\'s data, images and software come from, with the licence of each.', 'De dónde proceden los datos, las imágenes y los programas del Atlas, con la licencia de cada uno.', 'D\'où viennent les données, les images et les logiciels de l\'Atlas, avec la licence de chacun.', 'D\'on provenen les dades, les imatges i els programes de l\'Atles, amb la llicència de cadascun.'],
    ['Dati dei siti', 'Site data', 'Datos de los sitios', 'Données des sites', 'Dades dels llocs'],
    ['Mappa e livelli', 'Map and layers', 'Mapa y capas', 'Carte et couches', 'Mapa i capes'],
    ['Servizi e programmi', 'Services and software', 'Servicios y programas', 'Services et logiciels', 'Serveis i programes'],
    ['la licenza di ogni foto, scritta sotto la foto', 'the licence of each photo, written under the photo', 'la licencia de cada foto, escrita debajo de la foto', 'la licence de chaque photo, écrite sous la photo', 'la llicència de cada foto, escrita sota la foto'],
    ['condizioni d\'uso dell\'UNESCO', 'UNESCO terms of use', 'condiciones de uso de la UNESCO', 'conditions d\'utilisation de l\'UNESCO', 'condicions d\'ús de la UNESCO'],
    ['testo di pubblico dominio; edizione digitale CC BY-SA', 'public domain text; digital edition CC BY-SA', 'texto de dominio público; edición digital CC BY-SA', 'texte du domaine public ; édition numérique CC BY-SA', 'text de domini públic; edició digital CC BY-SA'],
    ['la licenza di ogni modello, scritta accanto al modello', 'the licence of each model, written next to the model', 'la licencia de cada modelo, escrita junto al modelo', 'la licence de chaque modèle, écrite à côté du modèle', 'la llicència de cada model, escrita al costat del model'],
    ['Articoli scientifici e registri nazionali', 'Scientific articles and national registers', 'Artículos científicos y registros nacionales', 'Articles scientifiques et registres nationaux', 'Articles científics i registres nacionals'],
    ['citati in ogni scheda', 'cited on each page', 'citados en cada ficha', 'cités dans chaque fiche', 'citats a cada fitxa'],
    ['condizioni d\'uso di Esri', 'Esri terms of use', 'condiciones de uso de Esri', 'conditions d\'utilisation d\'Esri', 'condicions d\'ús d\'Esri'],
    ['fonti aperte varie', 'various open sources', 'diversas fuentes abiertas', 'diverses sources ouvertes', 'diverses fonts obertes'],
    ['i testi tradotti restano CC BY-SA', 'translated texts remain CC BY-SA', 'los textos traducidos siguen siendo CC BY-SA', 'les textes traduits restent sous CC BY-SA', 'els textos traduïts continuen sent CC BY-SA'],
    ['elenco dei siti, date, reperti e nomi tradotti', 'list of sites, dates, finds and translated names', 'lista de sitios, fechas, hallazgos y nombres traducidos', 'liste des sites, dates, objets trouvés et noms traduits', 'llista de llocs, dates, troballes i noms traduïts'],
    ['testi delle schede', 'texts of the site pages', 'textos de las fichas', 'textes des fiches', 'textos de les fitxes'],
    ['fotografie e alcuni modelli 3D', 'photographs and some 3D models', 'fotografías y algunos modelos 3D', 'photographies et quelques modèles 3D', 'fotografies i alguns models 3D'],
    ['luoghi antichi, nomi antichi e descrizioni', 'ancient places, ancient names and descriptions', 'lugares antiguos, nombres antiguos y descripciones', 'lieux antiques, noms antiques et descriptions', 'llocs antics, noms antics i descripcions'],
    ['posizioni e periodi dei luoghi romani', 'locations and periods of Roman sites', 'posiciones y períodos de los lugares romanos', 'positions et périodes des lieux romains', 'posicions i períodes dels llocs romans'],
    ['siti archeologici in Italia', 'archaeological sites in Italy', 'sitios arqueológicos en Italia', 'sites archéologiques en Italie', 'jaciments arqueològics a Itàlia'],
    ['monumenti storici in Francia', 'historic monuments in France', 'monumentos históricos en Francia', 'monuments historiques en France', 'monuments històrics a França'],
    ['siti Patrimonio dell\'umanità', 'World Heritage sites', 'sitios Patrimonio de la Humanidad', 'sites du patrimoine mondial', 'llocs Patrimoni de la Humanitat'],
    ['passi di Pausania (traduzione di W.H.S. Jones, 1918)', 'passages from Pausanias (translation by W.H.S. Jones, 1918)', 'pasajes de Pausanias (traducción de W.H.S. Jones, 1918)', 'passages de Pausanias (traduction de W.H.S. Jones, 1918)', 'passatges de Pausànias (traducció de W.H.S. Jones, 1918)'],
    ['modelli 3D', '3D models', 'modelos 3D', 'modèles 3D', 'models 3D'],
    ['siti «Dalle ricerche» e «Scoperte recenti»', 'sites “From recent research” and “Recent discoveries”', 'sitios «De las investigaciones» y «Descubrimientos recientes»', 'sites « Selon les recherches » et « Découvertes récentes »', 'llocs «De les recerques» i «Descobriments recents»'],
    ['studi ritirati o corretti nelle «Scoperte recenti»', 'retracted or corrected studies in “Recent discoveries”', 'estudios retirados o corregidos en «Descubrimientos recientes»', 'études retirées ou corrigées dans « Découvertes récentes »', 'estudis retirats o corregits a «Descobriments recents»'],
    ['metadati aperti; i dati di Retraction Watch si citano', 'open metadata; Retraction Watch data are credited', 'metadatos abiertos; los datos de Retraction Watch se citan', 'métadonnées ouvertes ; les données de Retraction Watch sont citées', 'metadades obertes; les dades de Retraction Watch es citen'],
    ['nomi, confini, fiumi, ricerca dei luoghi e siti minori della zona', 'names, borders, rivers, place search and minor sites in the area', 'nombres, fronteras, ríos, búsqueda de lugares y sitios menores de la zona', 'noms, frontières, rivières, recherche de lieux et sites mineurs des environs', 'noms, fronteres, rius, cerca de llocs i llocs menors de la zona'],
    ['immagini dal satellite', 'satellite imagery', 'imágenes de satélite', 'images satellite', 'imatges de satèl·lit'],
    ['immagini ravvicinate', 'close-up imagery', 'imágenes cercanas', 'images rapprochées', 'imatges de prop'],
    ['rilievi', 'relief', 'relieve', 'relief', 'relleu'],
    ['strade romane', 'Roman roads', 'calzadas romanas', 'voies romaines', 'vies romanes'],
    ['imperi e regni', 'empires and kingdoms', 'imperios y reinos', 'empires et royaumes', 'imperis i regnes'],
    ['traduzione automatica delle schede', 'automatic translation of the pages', 'traducción automática de las fichas', 'traduction automatique des fiches', 'traducció automàtica de les fitxes'],
    ['mappa e globo', 'map and globe', 'mapa y globo', 'carte et globe', 'mapa i globus'],
    ['nomi in arabo, ebraico e scritture dell\'India', 'names in Arabic, Hebrew and the scripts of India', 'nombres en árabe, hebreo y escrituras de la India', 'noms en arabe, en hébreu et dans les écritures de l\'Inde', 'noms en àrab, hebreu i escriptures de l\'Índia'],
    ['caratteri', 'fonts', 'tipos de letra', 'polices', 'tipus de lletra'],
    ['bandierine dei paesi', 'country flags', 'banderas de los países', 'drapeaux des pays', 'banderes dels països'],

    ['Sito minore della zona', 'Minor site in this area', 'Sitio menor de la zona', 'Site mineur des environs', 'Lloc menor de la zona'],
    ['Carico le informazioni…', 'Loading the information…', 'Cargando la información…', 'Chargement des informations…', 'S\'està carregant la informació…'],
    ['Per questo sito gli archivi mondiali hanno solo nome e posizione: non esiste ancora una pagina di Wikipedia in italiano o in inglese.', 'For this site the world archives only have name and position: there is no Wikipedia page in Italian or English yet.', 'Para este sitio los archivos mundiales solo tienen nombre y posición: aún no existe una página de Wikipedia en italiano o en inglés.', 'Pour ce site, les archives mondiales n\'ont que le nom et la position : il n\'existe pas encore de page Wikipédia en italien ou en anglais.', 'Per a aquest lloc els arxius mundials només tenen el nom i la posició: encara no hi ha cap pàgina de la Viquipèdia ni en italià ni en anglès.'],
    ['Non sono riuscito a leggere la descrizione di questo sito.', 'The description of this site could not be loaded.', 'No se ha podido cargar la descripción de este sitio.', 'Impossible de charger la description de ce site.', 'No s\'ha pogut llegir la descripció d\'aquest lloc.'],
    ['Qui ci sono moltissimi siti minori: ne mostro {n}. Avvicina ancora per vederli tutti.', 'There are a great many minor sites here: {n} are shown. Zoom in further to see them all.', 'Aquí hay muchísimos sitios menores: se muestran {n}. Acércate más para verlos todos.', 'Il y a ici de très nombreux sites mineurs : {n} sont affichés. Zoomez encore pour les voir tous.', 'Aquí hi ha moltíssims llocs menors: se\'n mostren {n}. Apropa\'t més per veure\'ls tots.'],
    ['{n} siti minori in questa zona (puntini grigi: scuri se hanno una descrizione).', '{n} minor sites in this area (grey dots: dark if they have a description).', '{n} sitios menores en esta zona (puntitos grises: oscuros si tienen descripción).', '{n} sites mineurs dans cette zone (points gris : foncés s\'ils ont une description).', 'Llocs menors en aquesta zona: {n} (puntets grisos: foscos si tenen una descripció).'],
    ['Avvicina molto la mappa su una zona per vedere anche i siti minori.', 'Zoom right in on an area to see its minor sites too.', 'Acerca mucho el mapa a una zona para ver también sus sitios menores.', 'Zoomez fortement sur une zone pour voir aussi ses sites mineurs.', 'Apropa molt el mapa a una zona per veure també els llocs menors.'],
    ['Cerco i siti minori di questa zona…', 'Looking for minor sites in this area…', 'Buscando los sitios menores de esta zona…', 'Recherche des sites mineurs de cette zone…', 'S\'estan cercant els llocs menors d\'aquesta zona…'],
    ['Gli archivi mondiali non rispondono in questo momento. Riprova fra poco spostando la mappa.', 'The world archives are not responding right now. Try again shortly by moving the map.', 'Los archivos mundiales no responden en este momento. Vuelve a intentarlo dentro de poco moviendo el mapa.', 'Les archives mondiales ne répondent pas pour le moment. Réessayez dans un instant en déplaçant la carte.', 'Els arxius mundials no responen en aquest moment. Torna-ho a provar d\'aquí a una estona movent el mapa.'],

    ['Confronto fra siti', 'Site comparison', 'Comparación de sitios', 'Comparaison de sites', 'Comparació entre llocs'],
    ['Apri la scheda di un sito e premi “Aggiungi al confronto” (fino a tre siti) per vederli qui fianco a fianco.', 'Open the page of a site and press “Add to comparison” (up to three sites) to see them here side by side.', 'Abre la ficha de un sitio y pulsa «Añadir a la comparación» (hasta tres sitios) para verlos aquí uno junto a otro.', 'Ouvrez la fiche d\'un site et appuyez sur « Ajouter à la comparaison » (jusqu\'à trois sites) pour les voir ici côte à côte.', 'Obre la fitxa d\'un lloc i prem «Afegeix a la comparació» (fins a tres llocs) per veure\'ls aquí l\'un al costat de l\'altre.'],
    ['Togli {nome} dal confronto', 'Remove {nome} from the comparison', 'Quitar {nome} de la comparación', 'Retirer {nome} de la comparaison', 'Treu {nome} de la comparació'],
    ['Epoca', 'Period', 'Época', 'Époque', 'Època'],
    ['Tipo', 'Type', 'Tipo', 'Type', 'Tipus'],
    ['non indicato', 'not given', 'no indicado', 'non indiqué', 'no indicat'],
    ['sì', 'yes', 'sí', 'oui', 'sí'],
    ['non risulta', 'not listed', 'no consta', 'non répertorié', 'no consta'],
    ['{a} e {b} distano {km} km in linea d\'aria', '{a} and {b} are {km} km apart as the crow flies', '{a} y {b} distan {km} km en línea recta', '{a} et {b} sont distants de {km} km à vol d\'oiseau', '{a} i {b} són a {km} km de distància en línia recta'],
    ['{nome} è più antico di circa {anni} anni', '{nome} is about {anni} years older', '{nome} es unos {anni} años más antiguo', '{nome} est plus ancien d\'environ {anni} ans', '{nome} és uns {anni} anys anterior'],
    ['Calcolati sui siti che stai vedendo con i filtri attuali.', 'Calculated on the sites you are viewing with the current filters.', 'Calculados sobre los sitios que estás viendo con los filtros actuales.', 'Calculés sur les sites affichés avec les filtres actuels.', 'Calculades sobre els llocs que veus amb els filtres actuals.'],
    ['Calcolati su tutti i siti con scheda.', 'Calculated on all the sites with a page.', 'Calculados sobre todos los sitios con ficha.', 'Calculés sur tous les sites avec fiche.', 'Calculades sobre tots els llocs amb fitxa.'],
    ['Cambia ricerca, epoche o viaggio nel tempo e i numeri si aggiornano.', 'Change the search, the periods or the time slider and the figures update.', 'Cambia la búsqueda, las épocas o el viaje en el tiempo y las cifras se actualizan.', 'Modifiez la recherche, les époques ou le voyage dans le temps et les chiffres se mettent à jour.', 'Canvia la cerca, les èpoques o el viatge en el temps i les xifres s\'actualitzen.'],
    ['paesi', 'countries', 'países', 'pays', 'països'],
    ['Patrimonio UNESCO (secondo Wikidata)', 'UNESCO World Heritage (according to Wikidata)', 'Patrimonio de la UNESCO (según Wikidata)', 'Patrimoine de l\'UNESCO (selon Wikidata)', 'Patrimoni de la UNESCO (segons Wikidata)'],
    ['con anno di scoperta registrato', 'with a recorded year of discovery', 'con año de descubrimiento registrado', 'avec année de découverte enregistrée', 'amb l\'any del descobriment registrat'],
    ['Siti per epoca', 'Sites by period', 'Sitios por época', 'Sites par époque', 'Llocs per època'],
    ['Per i siti senza data registrata l\'epoca è stimata dalle parole della descrizione, quando possibile.', 'For sites with no recorded date the period is estimated from the words of the description, when possible.', 'Para los sitios sin fecha registrada la época se estima a partir de las palabras de la descripción, cuando es posible.', 'Pour les sites sans date enregistrée, l\'époque est estimée d\'après les mots de la description, quand c\'est possible.', 'Per als llocs sense data registrada, l\'època s\'estima a partir de les paraules de la descripció, quan és possible.'],
    ['Quando sono stati scoperti', 'When they were discovered', 'Cuándo fueron descubiertos', 'Quand ils ont été découverts', 'Quan es van descobrir'],
    ['Solo i {n} siti per cui gli archivi registrano l\'anno della scoperta.', 'Only the {n} sites for which the archives record the year of discovery.', 'Solo los {n} sitios para los que los archivos registran el año del descubrimiento.', 'Seulement les {n} sites dont les archives enregistrent l\'année de découverte.', 'Només els {n} llocs dels quals els arxius registren l\'any del descobriment.'],
    ['I paesi con più siti', 'The countries with the most sites', 'Los países con más sitios', 'Les pays avec le plus de sites', 'Els països amb més llocs'],
    ['I tipi di sito più frequenti', 'The most common types of site', 'Los tipos de sitio más frecuentes', 'Les types de site les plus fréquents', 'Els tipus de lloc més freqüents'],
    ['Chi ha scoperto più siti', 'Who discovered the most sites', 'Quién descubrió más sitios', 'Qui a découvert le plus de sites', 'Qui ha descobert més llocs'],
    ['Secondo i dati registrati su Wikidata, che sono incompleti.', 'According to the data recorded on Wikidata, which are incomplete.', 'Según los datos registrados en Wikidata, que son incompletos.', 'Selon les données enregistrées sur Wikidata, qui sont incomplètes.', 'Segons les dades registrades a Wikidata, que són incompletes.'],
    ['I dieci più antichi', 'The ten oldest', 'Los diez más antiguos', 'Les dix plus anciens', 'Els deu més antics'],
    ['Le scoperte più recenti', 'The most recent discoveries', 'Los descubrimientos más recientes', 'Les découvertes les plus récentes', 'Els descobriments més recents'],
    ['I più vicini a noi nel tempo', 'The closest to us in time', 'Los más cercanos a nosotros en el tiempo', 'Les plus proches de nous dans le temps', 'Els més propers a nosaltres en el temps'],
    ['scoperto nel {anno}', 'discovered in {anno}', 'descubierto en {anno}', 'découvert en {anno}', 'descobert l\'any {anno}'],
    ['Dati: Wikidata (CC0). Testi: Wikipedia in italiano e in altre lingue (CC BY-SA 4.0).', 'Data: Wikidata (CC0). Texts: Wikipedia in Italian and in other languages (CC BY-SA 4.0).', 'Datos: Wikidata (CC0). Textos: Wikipedia en italiano y en otros idiomas (CC BY-SA 4.0).', 'Données : Wikidata (CC0). Textes : Wikipédia en italien et dans d\'autres langues (CC BY-SA 4.0).', 'Dades: Wikidata (CC0). Textos: Viquipèdia en italià i en altres llengües (CC BY-SA 4.0).'],
    ['I numeri riflettono ciò che è registrato in questi archivi, non tutto ciò che esiste.', 'The figures reflect what is recorded in these archives, not everything that exists.', 'Las cifras reflejan lo que está registrado en estos archivos, no todo lo que existe.', 'Les chiffres reflètent ce qui est enregistré dans ces archives, pas tout ce qui existe.', 'Les xifres reflecteixen el que hi ha registrat en aquests arxius, no tot el que existeix.'],

    /* nomi antichi dei luoghi (Pleiades) e le loro lingue */
    ['Nome antico', 'Ancient name', 'Nombre antiguo', 'Nom antique', 'Nom antic'],
    ['Nomi antichi', 'Ancient names', 'Nombres antiguos', 'Noms antiques', 'Noms antics'],
    ['secondo Pleiades', 'according to Pleiades', 'según Pleiades', 'selon Pleiades', 'segons Pleiades'],
    ['latino', 'Latin', 'latín', 'latin', 'llatí'], ['greco antico', 'Ancient Greek', 'griego antiguo', 'grec ancien', 'grec antic'],
    ['greco miceneo', 'Mycenaean Greek', 'griego micénico', 'grec mycénien', 'grec micènic'], ['accadico', 'Akkadian', 'acadio', 'akkadien', 'accadi'],
    ['sumerico', 'Sumerian', 'sumerio', 'sumérien', 'sumeri'], ['egizio antico', 'Ancient Egyptian', 'egipcio antiguo', 'égyptien ancien', 'egipci antic'],
    ['ebraico antico', 'Ancient Hebrew', 'hebreo antiguo', 'hébreu ancien', 'hebreu antic'], ['ittita', 'Hittite', 'hitita', 'hittite', 'hitita'],
    ['copto', 'Coptic', 'copto', 'copte', 'copte'], ['aramaico', 'Aramaic', 'arameo', 'araméen', 'arameu'], ['siriaco', 'Syriac', 'siríaco', 'syriaque', 'siríac'],
    ['medio persiano', 'Middle Persian', 'persa medio', 'moyen-perse', 'persa mitjà'], ['persiano antico', 'Old Persian', 'persa antiguo', 'vieux-perse', 'persa antic'],
    ['etrusco', 'Etruscan', 'etrusco', 'étrusque', 'etrusc'], ['elamita', 'Elamite', 'elamita', 'élamite', 'elamita'], ['fenicio', 'Phoenician', 'fenicio', 'phénicien', 'fenici'],
    ['ugaritico', 'Ugaritic', 'ugarítico', 'ougaritique', 'ugarític'], ['urarteo', 'Urartian', 'urartiano', 'ourartéen', 'urartià'],
    ['sudarabico antico', 'Old South Arabian', 'sudarábigo antiguo', 'sudarabique ancien', 'sud-aràbic antic'], ['licio', 'Lycian', 'licio', 'lycien', 'lici'],

    /* nomi delle lingue dei testi */
    ['italiano', 'Italian', 'italiano', 'italien', 'italià'], ['inglese', 'English', 'inglés', 'anglais', 'anglès'],
    ['francese', 'French', 'francés', 'français', 'francès'], ['spagnolo', 'Spanish', 'español', 'espagnol', 'castellà'],
    ['tedesco', 'German', 'alemán', 'allemand', 'alemany'], ['portoghese', 'Portuguese', 'portugués', 'portugais', 'portuguès'],
    ['catalano', 'Catalan', 'catalán', 'catalan', 'català'], ['olandese', 'Dutch', 'neerlandés', 'néerlandais', 'neerlandès'],
    ['russo', 'Russian', 'ruso', 'russe', 'rus'], ['polacco', 'Polish', 'polaco', 'polonais', 'polonès'],
    ['svedese', 'Swedish', 'sueco', 'suédois', 'suec'], ['greco', 'Greek', 'griego', 'grec', 'grec'],
    ['turco', 'Turkish', 'turco', 'turc', 'turc'], ['arabo', 'Arabic', 'árabe', 'arabe', 'àrab'],
    ['ebraico', 'Hebrew', 'hebreo', 'hébreu', 'hebreu'], ['giapponese', 'Japanese', 'japonés', 'japonais', 'japonès'],
    ['cinese', 'Chinese', 'chino', 'chinois', 'xinès'], ['ucraino', 'Ukrainian', 'ucraniano', 'ukrainien', 'ucraïnès'],
    ['ceco', 'Czech', 'checo', 'tchèque', 'txec'], ['danese', 'Danish', 'danés', 'danois', 'danès'],
    ['norvegese', 'Norwegian', 'noruego', 'norvégien', 'noruec'], ['finlandese', 'Finnish', 'finés', 'finnois', 'finès'],
    ['ungherese', 'Hungarian', 'húngaro', 'hongrois', 'hongarès'], ['rumeno', 'Romanian', 'rumano', 'roumain', 'romanès'],
    ['bulgaro', 'Bulgarian', 'búlgaro', 'bulgare', 'búlgar'], ['serbo', 'Serbian', 'serbio', 'serbe', 'serbi'],
    ['croato', 'Croatian', 'croata', 'croate', 'croat'], ['persiano', 'Persian', 'persa', 'persan', 'persa'],
    ['coreano', 'Korean', 'coreano', 'coréen', 'coreà'], ['armeno', 'Armenian', 'armenio', 'arménien', 'armeni'],
    ['georgiano', 'Georgian', 'georgiano', 'géorgien', 'georgià'], ['basco', 'Basque', 'vasco', 'basque', 'basc'],
    ['galiziano', 'Galician', 'gallego', 'galicien', 'gallec'], ['macedone', 'Macedonian', 'macedonio', 'macédonien', 'macedoni'],
    ['gallese', 'Welsh', 'galés', 'gallois', 'gal·lès'], ['uzbeco', 'Uzbek', 'uzbeko', 'ouzbek', 'uzbek'],
    ['lituano', 'Lithuanian', 'lituano', 'lituanien', 'lituà'], ['lettone', 'Latvian', 'letón', 'letton', 'letó'],
    ['estone', 'Estonian', 'estonio', 'estonien', 'estonià'], ['bielorusso', 'Belarusian', 'bielorruso', 'biélorusse', 'belarús'],
    ['sloveno', 'Slovene', 'esloveno', 'slovène', 'eslovè'], ['slovacco', 'Slovak', 'eslovaco', 'slovaque', 'eslovac'],
    ['indonesiano', 'Indonesian', 'indonesio', 'indonésien', 'indonesi'], ['vietnamita', 'Vietnamese', 'vietnamita', 'vietnamien', 'vietnamita'],
    ['thailandese', 'Thai', 'tailandés', 'thaï', 'tailandès'], ['azero', 'Azerbaijani', 'azerí', 'azéri', 'àzeri'],
    /* ricerca con bandierina (ricerca.js, pezzo comune del Metodo Atlanti) */
    ['Nel mondo', 'In the world', 'En el mundo', 'Dans le monde', 'Al món'],
    ['risultati', 'results', 'resultados', 'résultats', 'resultats'],
    ['Nessun risultato', 'No results', 'Sin resultados', 'Aucun résultat', 'Cap resultat'],
    /* «Portami lì» (portami.js, pezzo comune del Metodo Atlanti) */
    ['Mappe Apple', 'Apple Maps', 'Mapas de Apple', 'Plans d\'Apple', 'Mapes d\'Apple'],
    ['Apre le indicazioni stradali in {app}', 'Opens directions in {app}', 'Abre las indicaciones en {app}', 'Ouvre l\'itinéraire dans {app}', 'Obre les indicacions a {app}'],
    ['Apri questo posto in', 'Open this place in', 'Abrir este lugar en', 'Ouvrir ce lieu dans', 'Obre aquest lloc a'],
    ['Il punto sulla mappa è approssimativo: controlla prima di partire.', 'The point on the map is approximate: check before you set off.', 'El punto del mapa es aproximado: compruébalo antes de salir.', 'Le point sur la carte est approximatif : vérifiez avant de partir.', 'El punt del mapa és aproximat: comprova-ho abans de sortir.'],
    /* «Vicino a me» (vicino.js, pezzo comune del Metodo Atlanti) */
    ['Vicino a me', 'Near me', 'Cerca de mí', 'Près de moi', 'A prop meu'],
    ['Nessun luogo con la posizione nell\'atlante.', 'No place in the atlas has a location.', 'Ningún lugar del atlas tiene ubicación.', 'Aucun lieu de l\'atlas n\'a de position.', 'L\'atles no té cap lloc amb ubicació.'],
    ['Niente qui intorno: ecco i più vicini, anche se lontani.', 'Nothing around here: these are the closest, even if far away.', 'Nada por aquí: estos son los más cercanos, aunque estén lejos.', 'Rien par ici : voici les plus proches, même s\'ils sont loin.', 'No hi ha res per aquí a prop: aquests són els més propers, encara que siguin lluny.'],
    ['Elenco ordinato dal più vicino a te.', 'List sorted from the closest to you.', 'Lista ordenada del más cercano a ti.', 'Liste triée du plus proche de vous.', 'Llista ordenada del més proper a tu.'],
    ['Questo apparecchio non sa dire dove si trova.', 'This device cannot tell where it is.', 'Este dispositivo no sabe decir dónde está.', 'Cet appareil ne sait pas dire où il se trouve.', 'Aquest dispositiu no pot indicar on és.'],
    ['La posizione si può chiedere solo dal sito vero (https), non da questa copia.', 'Your location can only be requested from the real site (https), not from this copy.', 'La ubicación solo se puede pedir desde el sitio real (https), no desde esta copia.', 'La position ne peut être demandée que depuis le vrai site (https), pas depuis cette copie.', 'La ubicació només es pot demanar des del web original (https), no des d\'aquesta còpia.'],
    ['Non ho il permesso di leggere la posizione: puoi darlo nelle impostazioni del browser.', 'I don\'t have permission to read your location: you can grant it in the browser settings.', 'No tengo permiso para leer la ubicación: puedes darlo en los ajustes del navegador.', 'Je n\'ai pas l\'autorisation de lire la position : vous pouvez la donner dans les réglages du navigateur.', 'L\'atles no té permís per accedir a la ubicació: el pots donar a la configuració del navegador.'],
    ['La posizione non arriva. Riprova all\'aperto o fra poco.', 'Your location isn\'t coming through. Try again outdoors or in a moment.', 'No se recibe la ubicación. Vuelve a intentarlo al aire libre o en un momento.', 'Votre position n\'arrive pas. Réessayez en plein air ou dans un instant.', 'No es rep la ubicació. Torna-ho a provar a l\'aire lliure o d\'aquí a una estona.'],
    ['Non riesco a sapere dove sei. Riprova fra poco.', 'I can\'t tell where you are. Try again in a moment.', 'No consigo saber dónde estás. Vuelve a intentarlo en un momento.', 'Je n\'arrive pas à savoir où vous êtes. Réessayez dans un instant.', 'No s\'ha pogut determinar on ets. Torna-ho a provar d\'aquí a una estona.'],
    /* giochi e carte (giochi.js, pezzo comune del Metodo Atlanti): i 63 testi del motore */
    ['Giochi', 'Games', 'Juegos', 'Jeux', 'Jocs'],
    ['Giochi per adulti.', 'Games for adults.', 'Juegos para adultos.', 'Jeux pour adultes.', 'Jocs per a adults.'],
    ['Chi gioca?', 'Who\'s playing?', '¿Quién juega?', 'Qui joue ?', 'Qui juga?'],
    ['Piccoli (6-8)', 'Little ones (6-8)', 'Pequeños (6-8)', 'Petits (6-8)', 'Petits (6-8)'],
    ['Ragazzi (9-12)', 'Kids (9-12)', 'Chicos (9-12)', 'Enfants (9-12)', 'Mitjans (9-12)'],
    ['Grandi', 'Grown-ups', 'Mayores', 'Grands', 'Grans'],
    ['Squadre', 'Teams', 'Equipos', 'Équipes', 'Equips'],
    ['Mistero del giorno', 'Mystery of the day', 'Misterio del día', 'Mystère du jour', 'Misteri del dia'],
    ['Già risolto oggi: torna domani!', 'Already solved today: come back tomorrow!', 'Ya resuelto hoy: ¡vuelve mañana!', 'Déjà résolu aujourd\'hui : reviens demain !', 'Ja resolt avui: torna demà!'],
    ['Tre indizi, una risposta.', 'Three clues, one answer.', 'Tres pistas, una respuesta.', 'Trois indices, une réponse.', 'Tres pistes, una resposta.'],
    ['Un po\' di tutto', 'A bit of everything', 'Un poco de todo', 'Un peu de tout', 'Una mica de tot'],
    ['In che paese?', 'Which country?', '¿En qué país?', 'Dans quel pays ?', 'En quin país?'],
    ['Più a nord', 'Furthest north', 'Más al norte', 'Le plus au nord', 'Més al nord'],
    ['Il più antico', 'The oldest', 'El más antiguo', 'Le plus ancien', 'El més antic'],
    ['Caccia sul globo', 'Globe hunt', 'Caza en el globo', 'Chasse sur le globe', 'Cacera al globus'],
    /* giochi comuni, dal modello del Metodo Atlanti (23/12/2026): suoni, domande in fila, posto della caccia */
    ["Ascolta", "Listen", "Escuchar", "Écouter", "Escolta"],
    ["Ferma", "Stop", "Parar", "Arrêter", "Atura"],
    /* biglietterie e app ufficiali dei siti più visitati (app.js, bigliettiUfficiali, 28/12/2026) */
    ["Biglietti ufficiali", "Official tickets", "Entradas oficiales", "Billets officiels", "Entrades oficials"],
    ["App ufficiale per iPhone", "Official iPhone app", "App oficial para iPhone", "Application officielle pour iPhone", "App oficial per a iPhone"],
    ["App ufficiale per Android", "Official Android app", "App oficial para Android", "Application officielle pour Android", "App oficial per a Android"],
    ["Indirizzi ufficiali controllati il {data}.", "Official links checked on {data}.", "Enlaces oficiales comprobados el {data}.", "Liens officiels vérifiés le {data}.", "Enllaços oficials comprovats: {data}."],
    /* «Ascolta la scheda»: pezzo comune voce.js, righe uguali al modello (28/12/2026); «Stampa» è nostra */
    ["Ascolta la scheda","Listen to this page","Escuchar la ficha","Écouter la fiche","Escolta la fitxa"],
    ["Ferma la lettura","Stop reading","Detener la lectura","Arrêter la lecture","Atura la lectura"],
    ["Su questo dispositivo manca una voce in questa lingua.","This device has no voice for this language.","En este dispositivo falta una voz en este idioma.","Cet appareil n'a pas de voix dans cette langue.","En aquest dispositiu no hi ha cap veu en aquesta llengua."],
    ["Il testo in questa lingua non è ancora pronto: riprova fra poco.","The text in this language is not ready yet: try again in a moment.","El texto en este idioma todavía no está listo: vuelve a intentarlo dentro de poco.","Le texte dans cette langue n'est pas encore prêt : réessaie dans un instant.","El text en aquesta llengua encara no està a punt: torna-ho a provar d'aquí a poc."],
    ["La voce si è fermata.","The voice stopped.","La voz se ha detenido.","La voix s'est arrêtée.","La veu s'ha aturat."],
    /* benvenuto e «Per insegnanti e famiglie» (app.js, 28/12/2026) */
    ["Da dove vuoi cominciare?", "Where would you like to start?", "¿Por dónde quieres empezar?", "Par où voulez-vous commencer ?", "Per on vols començar?"],
    ["L'archeologia del mondo sulla mappa, con le fonti degli studiosi a confronto.", "The world's archaeology on the map, with scholars' sources side by side.", "La arqueología del mundo en el mapa, con las fuentes de los especialistas comparadas.", "L'archéologie du monde sur la carte, avec les sources des chercheurs comparées.", "L'arqueologia del món al mapa, amb les fonts dels especialistes comparades."],
    ["Esplora la mappa", "Explore the map", "Explorar el mapa", "Explorer la carte", "Explora el mapa"],
    ["Per insegnanti e famiglie", "For teachers and families", "Para docentes y familias", "Pour les enseignants et les familles", "Per a docents i famílies"],
    ["Non mostrarlo più", "Don't show this again", "No volver a mostrar", "Ne plus afficher", "No tornar-ho a mostrar"],
    ["Come usare l'Atlante in classe e in famiglia, e che cosa salva sul dispositivo", "How to use the Atlas in class and at home, and what it saves on your device", "Cómo usar el Atlas en clase y en familia, y qué guarda en el dispositivo", "Comment utiliser l'Atlas en classe et en famille, et ce qu'il enregistre sur l'appareil", "Com fer servir l'Atles a classe i en família, i què desa al dispositiu"],
    ["☰ Menu", "☰ Menu", "☰ Menú", "☰ Menu", "☰ Menú"],
    ["L'Atlante è gratuito, senza pubblicità e senza iscrizione: in classe non serve creare account, e ciò che gli studenti salvano resta sul loro dispositivo.", "The Atlas is free, with no ads and no sign-up: in class nobody needs an account, and what students save stays on their own device.", "El Atlas es gratuito, sin publicidad y sin registro: en clase no hace falta crear cuentas, y lo que guardan los alumnos se queda en su dispositivo.", "L'Atlas est gratuit, sans publicité et sans inscription : en classe, aucun compte n'est nécessaire, et ce que les élèves enregistrent reste sur leur appareil.", "L'Atles és gratuït, sense publicitat i sense registre: a classe no cal crear comptes, i el que desen els alumnes es queda al seu dispositiu."],
    ["Una lezione di 50 minuti", "A 50-minute lesson", "Una clase de 50 minutos", "Une leçon de 50 minutes", "Una classe de 50 minuts"],
    ["Altre idee", "More ideas", "Más ideas", "D'autres idées", "Més idees"],
    ["Che cosa resta salvato e dove", "What is saved, and where", "Qué se guarda y dónde", "Ce qui est enregistré, et où", "Què es desa i on"],
    ["Da sapere", "Good to know", "A tener en cuenta", "À savoir", "A tenir en compte"],
    ["Apri un percorso guidato, per esempio «Le sette meraviglie del mondo antico», e seguite insieme le tappe sulla mappa: ogni tappa ha un breve testo e la sua fonte.", "Open a guided route, for example “The Seven Wonders of the Ancient World”, and follow the stops together on the map: each stop has a short text and its source.", "Abre un recorrido guiado, por ejemplo «Las siete maravillas del mundo antiguo», y seguid juntos las etapas en el mapa: cada etapa tiene un texto breve y su fuente.", "Ouvrez un parcours guidé, par exemple « Les Sept Merveilles du monde antique », et suivez ensemble les étapes sur la carte : chaque étape a un court texte et sa source.", "Obre un recorregut guiat, per exemple «Les set meravelles del món antic», i seguiu junts les etapes al mapa: cada etapa té un text breu i la seva font."],
    ["Ogni tappa si può ascoltare con «🔊 Ascolta»; nella scheda del luogo, «🔊 Ascolta la scheda» la legge ad alta voce e «🖨 Stampa» la mette su carta, senza la mappa.", "Each stop can be heard with “🔊 Listen”; in the place's entry, “🔊 Listen to this page” reads it aloud and “🖨 Print” puts it on paper, without the map.", "Cada etapa se puede escuchar con «🔊 Escuchar»; en la ficha del lugar, «🔊 Escuchar la ficha» la lee en voz alta e «🖨 Imprimir» la pasa a papel, sin el mapa.", "Chaque étape peut s'écouter avec « 🔊 Écouter » ; dans la fiche du lieu, « 🔊 Écouter la fiche » la lit à voix haute et « 🖨 Imprimer » la met sur papier, sans la carte.", "Cada etapa es pot escoltar amb «🔊 Escolta»; a la fitxa del lloc, «🔊 Escolta la fitxa» la llegeix en veu alta i «🖨 Imprimeix» la posa en paper, sense el mapa."],
    ["Chiudete con un gioco a squadre (fino a 4): «In fila nel tempo» o «Come si chiamava?». Nella fascia «Piccoli (6-8)» la voce legge le domande.", "Finish with a team game (up to 4 teams): “In order through time” or “What was it called?”. In the “Little ones (6-8)” level the voice reads the questions.", "Terminad con un juego por equipos (hasta 4): «En fila en el tiempo» o «¿Cómo se llamaba?». En la franja «Pequeños (6-8)» la voz lee las preguntas.", "Terminez par un jeu en équipes (jusqu'à 4) : « En ordre dans le temps » ou « Comment s'appelait-il ? ». Au niveau « Petits (6-8) », la voix lit les questions.", "Acabeu amb un joc per equips (fins a 4): «En fila en el temps» o «Com es deia?». A la franja «Petits (6-8)» la veu llegeix les preguntes."],
    ["Per casa: alla fine di un gioco, «Sfida un amico» crea un link con le stesse domande; mandalo alla classe e tutti giocano la stessa partita.", "For homework: at the end of a game, “Challenge a friend” makes a link with the same questions; send it to the class and everyone plays the same game.", "Para casa: al final de un juego, «Reta a un amigo» crea un enlace con las mismas preguntas; mándalo a la clase y todos juegan la misma partida.", "Pour la maison : à la fin d'un jeu, « Défie un ami » crée un lien avec les mêmes questions ; envoyez-le à la classe et tout le monde joue la même partie.", "Per a casa: al final d'un joc, «Desafia un amic» crea un enllaç amb les mateixes preguntes; envia'l a la classe i tothom juga la mateixa partida."],
    ["«Viaggio nel tempo» e «Imperi e regni»: fate scorrere i secoli e guardate nascere i siti e cambiare i confini (sono ricostruzioni approssimate).", "“Time travel” and “Empires and kingdoms”: let the centuries roll and watch sites appear and borders change (these are approximate reconstructions).", "«Viaje en el tiempo» e «Imperios y reinos»: haced pasar los siglos y mirad cómo nacen los sitios y cambian las fronteras (son reconstrucciones aproximadas).", "« Voyage dans le temps » et « Empires et royaumes » : faites défiler les siècles et regardez naître les sites et changer les frontières (ce sont des reconstitutions approximatives).", "«Viatge en el temps» i «Imperis i regnes»: feu córrer els segles i mireu com neixen els llocs i canvien les fronteres (són reconstruccions aproximades)."],
    ["«Cosa dicono gli studiosi»: quando gli archivi degli studiosi non sono d'accordo su una data, la scheda lo dice; è un buon esercizio chiedersi perché.", "“What scholars say”: when the scholars' databases disagree on a date, the entry says so; asking why is a good exercise.", "«Qué dicen los especialistas»: cuando los archivos de los especialistas no coinciden en una fecha, la ficha lo dice; preguntarse por qué es un buen ejercicio.", "« Ce que disent les chercheurs » : quand les bases des chercheurs ne s'accordent pas sur une date, la fiche le dit ; se demander pourquoi est un bon exercice.", "«Què diuen els especialistes»: quan els arxius dels especialistes no coincideixen en una data, la fitxa ho diu; preguntar-se per què és un bon exercici."],
    ["«Strade romane»: accendetele sulla mappa e cercate la strada che passa più vicino alla vostra città.", "“Roman roads”: switch them on and look for the road that passes closest to your town.", "«Calzadas romanas»: activadlas en el mapa y buscad la calzada que pasa más cerca de vuestra ciudad.", "« Voies romaines » : affichez-les sur la carte et cherchez la voie qui passe le plus près de votre ville.", "«Vies romanes»: activeu-les al mapa i busqueu la via que passa més a prop de la vostra ciutat."],
    ["Preferiti, note, carte vinte e viaggi restano solo su questo dispositivo: non ci sono account né un server dell'Atlante che li raccoglie.", "Favourites, notes, cards won and trips stay only on this device: there are no accounts and no Atlas server that collects them.", "Favoritos, notas, cartas ganadas y viajes se quedan solo en este dispositivo: no hay cuentas ni un servidor del Atlas que los recoja.", "Favoris, notes, cartes gagnées et voyages restent uniquement sur cet appareil : il n'y a ni compte ni serveur de l'Atlas qui les recueille.", "Preferits, notes, cartes guanyades i viatges es queden només en aquest dispositiu: no hi ha comptes ni cap servidor de l'Atles que els reculli."],
    ["La posizione si chiede solo quando la chiedi tu (con «Siti vicino a me» o «Qui e adesso»): l'Atlante non la salva e non la manda a nessuno.", "Your location is only requested when you ask (with “Sites near me” or “Here and now”): the Atlas does not save it or send it to anyone.", "La ubicación solo se pide cuando tú lo pides (con «Sitios cerca de mí» o «Aquí y ahora»): el Atlas no la guarda ni la envía a nadie.", "La position n'est demandée que lorsque vous le demandez (avec « Sites près de moi » ou « Ici et maintenant ») : l'Atlas ne l'enregistre pas et ne l'envoie à personne.", "La ubicació només es demana quan tu ho demanes (amb «Llocs a prop meu» o «Aquí i ara»): l'Atles no la desa ni l'envia a ningú."],
    ["Quando cerchi una città o un paese del mondo, le parole scritte vanno a OpenStreetMap, e solo se premi Invio o scegli la riga che cerca nel mondo: non scriverci dati personali.","When you search for a city or town in the world, the words you type go to OpenStreetMap, and only if you press Enter or choose the line that searches the world: don't type personal data there.","Cuando buscas una ciudad o un pueblo del mundo, las palabras escritas van a OpenStreetMap, y solo si pulsas Intro o eliges la línea que busca en el mundo: no escribas ahí datos personales.","Quand vous cherchez une ville ou un village du monde, les mots saisis sont envoyés à OpenStreetMap, et seulement si vous appuyez sur Entrée ou choisissez la ligne qui cherche dans le monde : n'y écrivez pas de données personnelles.","Quan cerques una ciutat o un poble del món, les paraules escrites van a OpenStreetMap, i només si prems Retorn o tries la línia que cerca al món: no hi escriguis dades personals."],
    ["Nell'Atlante non c'è pubblicità né alcun programma che conta o segue le visite.", "The Atlas has no ads and no program that counts or tracks visits.", "En el Atlas no hay publicidad ni ningún programa que cuente o siga las visitas.", "Dans l'Atlas, il n'y a ni publicité ni programme qui compte ou suit les visites.", "A l'Atles no hi ha publicitat ni cap programa que compti o segueixi les visites."],
    ["Mappa, foto e testi il dispositivo li chiede direttamente a chi li offre (immagini dal satellite, OpenStreetMap, Wikipedia e gli altri servizi elencati in «Fonti e licenze»), come fa qualsiasi sito.", "The device fetches the map, photos and texts directly from those who provide them (satellite images, OpenStreetMap, Wikipedia and the other services listed in “Sources and licences”), like any website.", "El dispositivo pide el mapa, las fotos y los textos directamente a quien los ofrece (imágenes de satélite, OpenStreetMap, Wikipedia y los demás servicios de «Fuentes y licencias»), como cualquier web.", "L'appareil demande la carte, les photos et les textes directement à ceux qui les proposent (images satellite, OpenStreetMap, Wikipédia et les autres services listés dans « Sources et licences »), comme n'importe quel site.", "El dispositiu demana el mapa, les fotos i els textos directament a qui els ofereix (imatges de satèl·lit, OpenStreetMap, la Viquipèdia i els altres serveis de «Fonts i llicències»), com qualsevol web."],
    ["Molte schede vengono da Wikipedia e da Wikidata; le {n} schede scritte per l'Atlante, i percorsi guidati e questa pagina sono stati scritti con l'intelligenza artificiale e non ancora riletti da un insegnante. Se trovi un errore, nella scheda c'è «⚑ Segnala un errore».", "Many entries come from Wikipedia and Wikidata; the {n} entries written for the Atlas, the guided routes and this page were written with artificial intelligence and have not yet been reviewed by a teacher. If you find a mistake, each entry has “⚑ Report a mistake”.", "Muchas fichas proceden de Wikipedia y Wikidata; las {n} fichas escritas para el Atlas, los recorridos guiados y esta página se han escrito con inteligencia artificial y todavía no los ha revisado ningún docente. Si encuentras un error, en la ficha está «⚑ Señalar un error».", "Beaucoup de fiches viennent de Wikipédia et de Wikidata ; les {n} fiches écrites pour l'Atlas, les parcours guidés et cette page ont été rédigés avec l'intelligence artificielle et n'ont pas encore été relus par un enseignant. Si vous trouvez une erreur, la fiche propose « ⚑ Signaler une erreur ».", "Moltes fitxes provenen de la Viquipèdia i de Wikidata; les {n} fitxes escrites per a l'Atles, els recorreguts guiats i aquesta pàgina s'han escrit amb intel·ligència artificial i encara no els ha revisat cap docent. Si hi trobes un error, a la fitxa hi ha «⚑ Informa d'un error»."],
    ["Il suono non si carica: serve la rete.", "The sound won't load: you need a connection.", "El sonido no se carga: hace falta conexión.", "Le son ne se charge pas : il faut du réseau.", "El so no es carrega: cal connexió a internet."],
    ["Peccato! Era qui: {luogo}.", "Too bad! It was here: {luogo}.", "¡Lástima! Estaba aquí: {luogo}.", "Dommage ! C'était ici : {luogo}.", "Llàstima! Era aquí: {luogo}."],
    ["Quasi! Riprova.", "So close! Try again.", "¡Casi! Prueba otra vez.", "Presque ! Essaie encore.", "Gairebé! Torna-ho a provar."],
    ["Suoni", "Sounds", "Sonidos", "Sons", "Sons"],
    ["Tocca in ordine, dal primo all'ultimo.", "Tap them in order, from first to last.", "Toca en orden, del primero al último.", "Touche dans l'ordre, du premier au dernier.", "Toca en ordre, del primer a l'últim."],
    /* «Scoperte recenti» (app.js, 29/12/2026) */
    ["Scoperte recenti", "Recent discoveries", "Descubrimientos recientes", "Découvertes récentes", "Descobriments recents"],
    ["Scoperta recente", "Recent discovery", "Descubrimiento reciente", "Découverte récente", "Descobriment recent"],
    ["Annunciata il {data}", "Announced on {data}", "Anunciado el {data}", "Annoncée le {data}", "Anunciat el {data}"],
    ["Tutte le scoperte recenti", "All recent discoveries", "Todos los descubrimientos recientes", "Toutes les découvertes récentes", "Tots els descobriments recents"],
    ["Fonti", "Sources", "Fuentes", "Sources", "Fonts"],
    ["Apri la scheda: {luogo}", "Open the entry: {luogo}", "Abrir la ficha: {luogo}", "Ouvrir la fiche : {luogo}", "Obre la fitxa: {luogo}"],
    ["Luogo nuovo nell'Atlante", "New place in the Atlas", "Lugar nuevo en el Atlas", "Nouveau lieu dans l'Atlas", "Lloc nou a l'Atles"],
    ["scoperte nuove da vedere", "new discoveries to see", "descubrimientos nuevos por ver", "nouvelles découvertes à voir", "descobriments nous per veure"],
    /* tipo di fonte e stato della prova di una scoperta (controllo totale, 29/12/2026; scoperte_recenti.py ritiri) */
    ["fonte primaria", "primary source", "fuente primaria", "source primaire", "font primària"],
    /* idee del controllo totale (30/12/2026): tipo di fonte, registro delle correzioni, continenti, elenco RSS, scoperte sui luoghi salvati */
    ["articolo scientifico con revisione", "peer-reviewed scientific article", "artículo científico revisado", "article scientifique évalué par des pairs", "article científic revisat"],
    ["annuncio dell'ente", "announcement by the institution", "anuncio de la institución", "annonce de l'organisme", "anunci de la institució"],
    ["libro o rapporto di scavo", "book or excavation report", "libro o informe de excavación", "livre ou rapport de fouille", "llibre o informe d'excavació"],
    ["comunicato stampa", "press release", "nota de prensa", "communiqué de presse", "nota de premsa"],
    ["giornale o agenzia", "newspaper or news agency", "periódico o agencia", "journal ou agence", "diari o agència"],
    ["Corretta il {data}", "Corrected on {data}", "Corregido el {data}", "Corrigée le {data}", "Corregit el {data}"],
    ["Registro delle correzioni", "Corrections log", "Registro de correcciones", "Registre des corrections", "Registre de correccions"],
    ["Nessuna correzione finora. Se una fonte corregge o ritira una scoperta, la correzione compare qui con la data.",
     "No corrections so far. If a source corrects or retracts a discovery, the correction appears here with the date.",
     "Ninguna corrección por ahora. Si una fuente corrige o retira un descubrimiento, la corrección aparece aquí con la fecha.",
     "Aucune correction pour l'instant. Si une source corrige ou retire une découverte, la correction apparaît ici avec la date.",
     "Cap correcció de moment. Si una font corregeix o retira un descobriment, la correcció apareix aquí amb la data."],
    ["Per continente", "By continent", "Por continente", "Par continent", "Per continent"],
    ["Africa", "Africa", "África", "Afrique", "Àfrica"],
    ["Asia", "Asia", "Asia", "Asie", "Àsia"],
    ["Europa", "Europe", "Europa", "Europe", "Europa"],
    ["America del Nord e Centrale", "North and Central America", "América del Norte y Central", "Amérique du Nord et centrale", "Amèrica del Nord i Central"],
    ["America del Sud", "South America", "América del Sur", "Amérique du Sud", "Amèrica del Sud"],
    ["Oceania", "Oceania", "Oceanía", "Océanie", "Oceania"],
    ["Segui le scoperte con un lettore RSS", "Follow the discoveries with an RSS reader", "Sigue los descubrimientos con un lector RSS", "Suivre les découvertes avec un lecteur RSS", "Segueix els descobriments amb un lector RSS"],
    ["un elenco che i programmi di notizie controllano da soli: niente mail, niente iscrizione",
     "a feed that news apps check on their own: no email, no sign-up",
     "una lista que los programas de noticias consultan solos: sin correo, sin registro",
     "un flux que les applications d'actualités consultent toutes seules : pas d'e-mail, pas d'inscription",
     "una llista que els programes de notícies consulten tots sols: sense correu, sense registre"],
    ["Nessuna immagine è fatta con l'intelligenza artificiale.", "No images are made with artificial intelligence.", "Ninguna imagen está hecha con inteligencia artificial.",
     "Aucune image n'est créée avec l'intelligence artificielle.", "Cap imatge no està feta amb intel·ligència artificial."],
    ["Scoperta recente su un tuo luogo", "Recent discovery at one of your places", "Descubrimiento reciente en uno de tus lugares",
     "Découverte récente dans l'un de vos lieux", "Descobriment recent en un dels teus llocs"],
    /* idee del controllo totale (30/12/2026): cita, luogo del giorno, prossimi da scoprire, foglio per le famiglie, Classroom, riuso, versione leggera */
    ["Prossimi da scoprire", "Next to discover", "Próximos por descubrir", "Prochains à découvrir", "Propers per descobrir"],
    ["{epoche}, secondo Pleiades", "{epoche}, according to Pleiades", "{epoche}, según Pleiades", "{epoche}, selon Pleiades", "{epoche}, segons Pleiades"],
    ["{data} (dal testo della scheda)", "{data} (from the entry's text)", "{data} (según el texto de la ficha)", "{data} (d'après le texte de la fiche)", "{data} (segons el text de la fitxa)"],
    ["a {km} km da {luogo}", "{km} km from {luogo}", "a {km} km de {luogo}", "à {km} km de {luogo}", "a {km} km de {luogo}"],
    ["Cita questa scheda", "Cite this entry", "Cita esta ficha", "Citer cette fiche", "Cita aquesta fitxa"],
    ["Citazione copiata", "Citation copied", "Cita copiada", "Citation copiée", "Citació copiada"],
    ["Copiala da qui sotto", "Copy it from below", "Cópiala desde aquí abajo", "Copiez-la ci-dessous", "Copia-la d'aquí sota"],
    ["«{nome}», scheda dell'Atlante Archeologico, {indirizzo} (consultata il {data}).",
     "“{nome}”, Archaeological Atlas entry, {indirizzo} (accessed {data}).",
     "«{nome}», ficha del Atlas Arqueológico, {indirizzo} (consultada el {data}).",
     "«\u00a0{nome}\u00a0», fiche de l'Atlas archéologique, {indirizzo} (consultée le {data}).",
     "«{nome}», fitxa de l'Atles Arqueològic, {indirizzo} (consultada el {data})."],
    ["Il luogo del giorno", "Place of the day", "El lugar del día", "Le lieu du jour", "El lloc del dia"],
    ["Foglio per la scuola e le famiglie", "Sheet for schools and families", "Hoja para la escuela y las familias", "Fiche pour l'école et les familles", "Full per a l'escola i les famílies"],
    ["L'Atlante Archeologico in breve, da stampare o da allegare a una circolare.", "The Archaeological Atlas in brief, to print or attach to a school letter.",
     "El Atlas Arqueológico en breve, para imprimir o adjuntar a una circular.", "L'Atlas archéologique en bref, à imprimer ou à joindre à une circulaire.",
     "L'Atles Arqueològic en breu, per imprimir o adjuntar a una circular."],
    ["Gratuito, senza pubblicità e senza iscrizione: nessun account, né per chi studia né per chi insegna.",
     "Free, with no ads and no sign-up: no accounts, neither for students nor for teachers.",
     "Gratuito, sin publicidad y sin registro: ninguna cuenta, ni para quien estudia ni para quien enseña.",
     "Gratuit, sans publicité et sans inscription : aucun compte, ni pour les élèves ni pour les enseignants.",
     "Gratuït, sense publicitat i sense registre: cap compte, ni per a qui estudia ni per a qui ensenya."],
    ["Quando una scheda si traduce al volo, il suo testo va al traduttore MinT di Wikimedia: è il testo della scheda, non dati di chi legge.",
     "When an entry is translated on the fly, its text goes to Wikimedia's MinT translator: it is the text of the entry, not data about the reader.",
     "Cuando una ficha se traduce al momento, su texto va al traductor MinT de Wikimedia: es el texto de la ficha, no datos de quien lee.",
     "Quand une fiche est traduite à la volée, son texte part vers le traducteur MinT de Wikimedia : c'est le texte de la fiche, pas des données sur le lecteur.",
     "Quan una fitxa es tradueix al moment, el seu text va al traductor MinT de Wikimedia: és el text de la fitxa, no dades de qui llegeix."],
    ["Il sito è ospitato da GitHub Pages: come scrive GitHub, l'indirizzo internet di chi visita viene registrato per motivi di sicurezza.",
     "The site is hosted on GitHub Pages: as GitHub states, visitors' IP addresses are logged for security purposes.",
     "El sitio está alojado en GitHub Pages: como indica GitHub, la dirección IP de quien lo visita se registra por motivos de seguridad.",
     "Le site est hébergé par GitHub Pages : comme l'indique GitHub, l'adresse IP des visiteurs est enregistrée pour des raisons de sécurité.",
     "El lloc està allotjat a GitHub Pages: com indica GitHub, l'adreça IP de qui el visita es registra per motius de seguretat."],
    ["Per cancellare tutto ciò che è salvato: nelle impostazioni del browser, cancella i dati del sito stefanokohtao.github.io (si cancellano anche quelli degli altri atlanti della serie, che stanno allo stesso indirizzo).",
     "To delete everything saved: in the browser settings, clear the site data for stefanokohtao.github.io (this also clears the other atlases in the series, which share the same address).",
     "Para borrar todo lo guardado: en los ajustes del navegador, borra los datos del sitio stefanokohtao.github.io (también se borran los de los otros atlas de la serie, que están en la misma dirección).",
     "Pour tout effacer : dans les réglages du navigateur, effacez les données du site stefanokohtao.github.io (cela efface aussi celles des autres atlas de la série, qui sont à la même adresse).",
     "Per esborrar tot el que s'ha desat: a la configuració del navegador, esborra les dades del lloc stefanokohtao.github.io (també s'esborren les dels altres atles de la sèrie, que són a la mateixa adreça)."],
    ["Molti testi vengono da Wikipedia; le schede scritte per l'Atlante e i percorsi guidati sono scritti con l'intelligenza artificiale e non ancora riletti da un insegnante. In ogni scheda c'è «⚑ Segnala un errore».",
     "Many texts come from Wikipedia; the entries written for the Atlas and the guided tours were written with artificial intelligence and have not yet been checked by a teacher. Every entry has “⚑ Report a mistake”.",
     "Muchos textos vienen de Wikipedia; las fichas escritas para el Atlas y los recorridos guiados están escritos con inteligencia artificial y aún no los ha revisado ningún docente. En cada ficha está «⚑ Señalar un error».",
     "Beaucoup de textes viennent de Wikipédia ; les fiches écrites pour l'Atlas et les parcours guidés ont été rédigés avec l'intelligence artificielle et pas encore relus par un enseignant. Chaque fiche a « ⚑ Signaler une erreur ».",
     "Molts textos venen de la Viquipèdia; les fitxes escrites per a l'Atles i els recorreguts guiats estan escrits amb intel·ligència artificial i encara no els ha revisat cap docent. A cada fitxa hi ha «⚑ Informa d'un error»."],
    ["Condividi su Google Classroom", "Share on Google Classroom", "Compartir en Google Classroom", "Partager sur Google Classroom", "Comparteix a Google Classroom"],
    ["Si apre Google Classroom: serve l'account della scuola. L'Atlante non manda niente a Google finché non tocchi il link.",
     "Google Classroom opens: you need your school account. The Atlas sends nothing to Google until you tap the link.",
     "Se abre Google Classroom: hace falta la cuenta de la escuela. El Atlas no envía nada a Google hasta que tocas el enlace.",
     "Google Classroom s'ouvre : il faut le compte de l'école. L'Atlas n'envoie rien à Google tant que vous ne touchez pas le lien.",
     "S'obre Google Classroom: cal el compte de l'escola. L'Atles no envia res a Google fins que no toques l'enllaç."],
    ["✓ si può riusare, rispettando la licenza", "✓ reusable, following the licence", "✓ se puede reutilizar, respetando la licencia", "✓ réutilisable, en respectant la licence", "✓ es pot reutilitzar, respectant la llicència"],
    ["✓ si può riusare secondo la licenza di ogni file", "✓ reusable under each file's licence", "✓ se puede reutilizar según la licencia de cada archivo", "✓ réutilisable selon la licence de chaque fichier", "✓ es pot reutilitzar segons la llicència de cada fitxer"],
    ["riuso secondo le condizioni di chi la offre", "reuse under the provider's own terms", "reutilización según las condiciones de quien la ofrece", "réutilisation selon les conditions du fournisseur", "reutilització segons les condicions de qui l'ofereix"],
    ["solo collegamenti: qui non c'è niente da riusare", "links only: nothing here to reuse", "solo enlaces: aquí no hay nada que reutilizar", "liens seulement : rien à réutiliser ici", "només enllaços: aquí no hi ha res per reutilitzar"],
    ["Versione leggera, senza mappa", "Light version, without the map", "Versión ligera, sin mapa", "Version légère, sans carte", "Versió lleugera, sense mapa"],
    ["Le schede principali, paese per paese, senza mappa: per la rete lenta e i telefoni vecchi", "The main entries, country by country, without the map: for slow connections and old phones",
     "Las fichas principales, país por país, sin mapa: para la conexión lenta y los teléfonos antiguos", "Les fiches principales, pays par pays, sans carte : pour les connexions lentes et les vieux téléphones",
     "Les fitxes principals, país per país, sense mapa: per a la connexió lenta i els telèfons antics"],
    ["Studio ritirato dalla rivista il {data}", "Study retracted by the journal on {data}", "Estudio retirado por la revista el {data}", "Étude retirée par la revue le {data}", "Estudi retirat per la revista el {data}"],
    ["Correzione pubblicata il {data}", "Correction published on {data}", "Corrección publicada el {data}", "Correction publiée le {data}", "Correcció publicada el {data}"],
    ["Messa in dubbio da altri studiosi dal {data}", "Questioned by other scholars since {data}", "Puesto en duda por otros especialistas desde el {data}", "Mise en doute par d'autres chercheurs depuis le {data}", "Posat en dubte per altres especialistes, amb un avís publicat el {data}"],
    ["Le scoperte archeologiche annunciate dagli enti che hanno scavato e dalle riviste scientifiche. Ogni mattina l'Atlante legge le loro pagine e aggiunge solo le scoperte confermate da due fonti, almeno una dell'ente o della rivista.",
     "Archaeological discoveries announced by the bodies that carried out the excavations and by scientific journals. Every morning the Atlas reads their pages and adds only discoveries confirmed by two sources, at least one of them the body or the journal.",
     "Los descubrimientos arqueológicos anunciados por las instituciones que han excavado y por las revistas científicas. Cada mañana el Atlas lee sus páginas y añade solo los descubrimientos confirmados por dos fuentes, al menos una de la institución o de la revista.",
     "Les découvertes archéologiques annoncées par les organismes qui ont fouillé et par les revues scientifiques. Chaque matin, l'Atlas lit leurs pages et n'ajoute que les découvertes confirmées par deux sources, dont au moins une de l'organisme ou de la revue.",
     "Els descobriments arqueològics anunciats per les institucions que han excavat i per les revistes científiques. Cada matí l'Atles en llegeix les pàgines i només hi afegeix els descobriments confirmats per dues fonts, almenys una de la institució o de la revista."],
    ["Per ora non ci sono scoperte controllate: l'Atlante legge le fonti ogni mattina.", "There are no checked discoveries yet: the Atlas reads its sources every morning.", "Por ahora no hay descubrimientos comprobados: el Atlas lee las fuentes cada mañana.", "Pour l'instant, il n'y a pas de découvertes vérifiées : l'Atlas lit ses sources chaque matin.", "De moment no hi ha descobriments comprovats: l'Atles llegeix les fonts cada matí."],
    ["Testi scritti con l'intelligenza artificiale a partire dalle fonti e controllati da un secondo revisore automatico; non ancora riletti da un archeologo.",
     "Texts written with artificial intelligence from the sources and checked by a second automatic reviewer; not yet reviewed by an archaeologist.",
     "Textos escritos con inteligencia artificial a partir de las fuentes y comprobados por un segundo revisor automático; todavía no los ha revisado ningún arqueólogo.",
     "Textes rédigés avec l'intelligence artificielle à partir des sources et vérifiés par un second relecteur automatique ; pas encore relus par un archéologue.",
     "Textos escrits amb intel·ligència artificial a partir de les fonts i comprovats per un segon revisor automàtic; encara no els ha revisat cap arqueòleg."],
    /* «Novità del mese» (novita.js, pezzo comune del Metodo Atlanti, 23/12/2026): i testi dell'elenco TESTI, poi le parole dell'Atlante */
    ['Novità', 'What\'s new', 'Novedades', 'Nouveautés', 'Novetats'],
    ['Novità del mese', 'What\'s new this month', 'Novedades del mes', 'Nouveautés du mois', 'Novetats del mes'],
    ['da vedere', 'not seen yet', 'sin ver', 'pas encore vu', 'per veure'],
    ['Nuovi', 'New', 'Nuevos', 'Nouveaux', 'Nous'],
    ['Corretti', 'Corrected', 'Corregidos', 'Corrigés', 'Corregits'],
    ['Nuovi: {n}', 'New: {n}', 'Nuevos: {n}', 'Nouveaux : {n}', 'Nous: {n}'],
    ['Corretti: {n}', 'Corrected: {n}', 'Corregidos: {n}', 'Corrigés : {n}', 'Corregits: {n}'],
    ['Tolti: {n}', 'Removed: {n}', 'Quitados: {n}', 'Retirés : {n}', 'Trets: {n}'],
    ['Carte nuove da vincere: {n}', 'New cards to win: {n}', 'Cartas nuevas por ganar: {n}', 'Nouvelles cartes à gagner : {n}', 'Cartes noves per guanyar: {n}'],
    ['Gioca', 'Play', 'Jugar', 'Jouer', 'Juga'],
    ['L\'atlante si aggiorna da solo ogni mese dalle sue fonti.', 'The atlas updates itself every month from its sources.', 'El atlas se actualiza solo cada mes desde sus fuentes.', 'L\'atlas se met à jour tout seul chaque mois à partir de ses sources.', 'L\'atles s\'actualitza sol cada mes a partir de les seves fonts.'],
    ['Luoghi nuovi', 'New places', 'Lugares nuevos', 'Nouveaux lieux', 'Llocs nous'],
    ['Luoghi corretti', 'Corrected places', 'Lugares corregidos', 'Lieux corrigés', 'Llocs corregits'],
    ['Luoghi nuovi: {n}', 'New places: {n}', 'Lugares nuevos: {n}', 'Nouveaux lieux : {n}', 'Llocs nous: {n}'],
    ['Luoghi corretti: {n}', 'Corrected places: {n}', 'Lugares corregidos: {n}', 'Lieux corrigés : {n}', 'Llocs corregits: {n}'],
    ['Luoghi tolti: {n}', 'Places removed: {n}', 'Lugares quitados: {n}', 'Lieux retirés : {n}', 'Llocs trets: {n}'],
    ['Album: {n} carte su {m}', 'Album: {n} cards out of {m}', 'Álbum: {n} cartas de {m}', 'Album : {n} cartes sur {m}', 'Àlbum: {n} de {m} cartes'],
    ['Paesi raccolti: {n}', 'Countries collected: {n}', 'Países reunidos: {n}', 'Pays collectés : {n}', 'Països recollits: {n}'],
    ['Continenti: {n} su {m}', 'Continents: {n} of {m}', 'Continentes: {n} de {m}', 'Continents : {n} sur {m}', 'Continents: {n} de {m}'],
    ['Comune', 'Common', 'Común', 'Commune', 'Comuna'],
    ['Non comune', 'Uncommon', 'Poco común', 'Peu commune', 'Poc comuna'],
    ['Rara', 'Rare', 'Rara', 'Rare', 'Rara'],
    ['Leggendaria', 'Legendary', 'Legendaria', 'Légendaire', 'Llegendària'],
    ['Punti e album restano su questo dispositivo: niente acquisti, niente pubblicità, niente classifiche online.', 'Points and album stay on this device: no purchases, no ads, no online leaderboards.', 'Los puntos y el álbum se quedan en este dispositivo: sin compras, sin publicidad, sin clasificaciones en línea.', 'Les points et l\'album restent sur cet appareil : pas d\'achats, pas de publicité, pas de classements en ligne.', 'Els punts i l\'àlbum es queden en aquest dispositiu: sense compres, sense publicitat, sense classificacions en línia.'],
    ['Svuota l\'album', 'Empty the album', 'Vaciar el álbum', 'Vider l\'album', 'Buida l\'àlbum'],
    ['Vuoi davvero svuotare l\'album? Le carte si perdono.', 'Do you really want to empty the album? The cards will be lost.', '¿De verdad quieres vaciar el álbum? Las cartas se pierden.', 'Veux-tu vraiment vider l\'album ? Les cartes seront perdues.', 'De debò vols buidar l\'àlbum? Es perdran totes les cartes.'],
    ['Per questo gioco mancano i dati.', 'This game is missing the data it needs.', 'A este juego le faltan datos.', 'Il manque des données pour ce jeu.', 'Falten dades per a aquest joc.'],
    ['Indietro', 'Back', 'Atrás', 'Retour', 'Enrere'],
    ['Domanda {n} di {m}', 'Question {n} of {m}', 'Pregunta {n} de {m}', 'Question {n} sur {m}', 'Pregunta {n} de {m}'],
    ['Tocca alla squadra {n}', 'Team {n}\'s turn', 'Le toca al equipo {n}', 'Au tour de l\'équipe {n}', 'Torn de l\'equip {n}'],
    ['In che paese si trova {nome}?', 'Which country is {nome} in?', '¿En qué país está {nome}?', 'Dans quel pays se trouve {nome} ?', 'En quin país és {nome}?'],
    ['Quale di questi è più a nord?', 'Which of these is furthest north?', '¿Cuál de estos está más al norte?', 'Lequel de ceux-ci est le plus au nord ?', 'Quin d\'aquests és més al nord?'],
    ['Quale di questi è il più antico?', 'Which of these is the oldest?', '¿Cuál de estos es el más antiguo?', 'Lequel de ceux-ci est le plus ancien ?', 'Quin d\'aquests és el més antic?'],
    ['Trova sulla mappa: {nome}', 'Find on the map: {nome}', 'Encuentra en el mapa: {nome}', 'Trouve sur la carte : {nome}', 'Troba al mapa: {nome}'],
    ['Mistero del giorno: chi sono?', 'Mystery of the day: who am I?', 'Misterio del día: ¿quién soy?', 'Mystère du jour : qui suis-je ?', 'Misteri del dia: qui soc?'],
    ['Tocca la mappa dove pensi che sia. Hai 3 tentativi.', 'Tap the map where you think it is. You have 3 tries.', 'Toca el mapa donde crees que está. Tienes 3 intentos.', 'Touche la carte là où tu penses qu\'il se trouve. Tu as 3 essais.', 'Toca el mapa on creus que és. Tens 3 intents.'],
    ['Basta così', 'That\'s enough', 'Ya basta', 'Ça suffit', 'Prou'],
    ['Un altro indizio', 'Another clue', 'Otra pista', 'Un autre indice', 'Una altra pista'],
    ['Fuochino! Sei a {km} km: vai verso {dir}.', 'Getting warm! You\'re {km} km away: go {dir}.', '¡Caliente! Estás a {km} km: ve hacia el {dir}.', 'Tu chauffes ! Tu es à {km} km : va vers le {dir}.', 'Calent! Ets a {km} km: ves en direcció {dir}.'],
    ['Acqua! Sei a {km} km: vai verso {dir}.', 'Cold! You\'re {km} km away: go {dir}.', '¡Frío! Estás a {km} km: ve hacia el {dir}.', 'Tu refroidis ! Tu es à {km} km : va vers le {dir}.', 'Fred! Ets a {km} km: ves en direcció {dir}.'],
    ['nord', 'north', 'norte', 'nord', 'nord'],
    ['nord-est', 'north-east', 'noreste', 'nord-est', 'nord-est'],
    ['est', 'east', 'este', 'est', 'est'],
    ['sud-est', 'south-east', 'sureste', 'sud-est', 'sud-est'],
    ['sud', 'south', 'sur', 'sud', 'sud'],
    ['sud-ovest', 'south-west', 'suroeste', 'sud-ouest', 'sud-oest'],
    ['ovest', 'west', 'oeste', 'ouest', 'oest'],
    ['nord-ovest', 'north-west', 'noroeste', 'nord-ouest', 'nord-oest'],
    ['Giusto!', 'Correct!', '¡Correcto!', 'Bravo !', 'Correcte!'],
    ['No: era {r}.', 'No: it was {r}.', 'No: era {r}.', 'Non : c\'était {r}.', 'No: era {r}.'],
    ['Peccato!', 'Too bad!', '¡Lástima!', 'Dommage !', 'Llàstima!'],
    ['Carta nuova per l\'album!', 'New card for the album!', '¡Carta nueva para el álbum!', 'Nouvelle carte pour l\'album !', 'Carta nova per a l\'àlbum!'],
    ['Avanti', 'Next', 'Siguiente', 'Suivant', 'Següent'],
    ['Fine', 'Finish', 'Fin', 'Fin', 'Acaba'],
    ['Pareggio!', 'It\'s a tie!', '¡Empate!', 'Égalité !', 'Empat!'],
    ['Vince la squadra {n}!', 'Team {n} wins!', '¡Gana el equipo {n}!', 'L\'équipe {n} gagne !', 'Guanya l\'equip {n}!'],
    ['Hai fatto {p} punti.', 'You scored {p} points.', 'Has hecho {p} puntos.', 'Tu as marqué {p} points.', 'Punts aconseguits: {p}.'],
    ['Squadra {n}', 'Team {n}', 'Equipo {n}', 'Équipe {n}', 'Equip {n}'],
    ['Carte nuove: {n}', 'New cards: {n}', 'Cartas nuevas: {n}', 'Nouvelles cartes : {n}', 'Cartes noves: {n}'],
    ['Sfida un amico', 'Challenge a friend', 'Reta a un amigo', 'Défie un ami', 'Desafia un amic'],
    ['Altri giochi', 'More games', 'Más juegos', 'Autres jeux', 'Més jocs'],
    ['Collegamento copiato', 'Link copied', 'Enlace copiado', 'Lien copié', 'Enllaç copiat'],
    ['Domande scritte con l\'aiuto dell\'IA, non ancora rilette da un insegnante.', 'Questions written with the help of AI, not yet reviewed by a teacher.', 'Preguntas escritas con ayuda de la IA, aún no revisadas por un profesor.', 'Questions écrites avec l\'aide de l\'IA, pas encore relues par un enseignant.', 'Preguntes escrites amb l\'ajuda de la IA, encara no revisades per cap docent.'],
    ['Il gioco aspetta il tuo tocco.', 'The game waits for your tap.', 'El juego espera tu toque.', 'Le jeu attend que tu touches.', 'El joc espera el teu toc.'],
    /* giochi propri dell'Archeologico (testi scritti con l'aiuto dell'IA) */
    ['Quale civiltà?', 'Which civilisation?', '¿Qué civilización?', 'Quelle civilisation ?', 'Quina civilització?'],
    ['A quale civiltà o epoca appartiene {nome}?', 'Which civilisation or period does {nome} belong to?', '¿A qué civilización o época pertenece {nome}?', 'À quelle civilisation ou époque appartient {nome} ?', 'A quina civilització o època pertany {nome}?'],
    ['Mistero del giorno: quale sito sono?', 'Mystery of the day: which site am I?', 'Misterio del día: ¿qué sitio soy?', 'Mystère du jour : quel site suis-je ?', 'Misteri del dia: quin lloc soc?'],
    /* «Aa», grandezza del testo, e comandi della mappa (testo.js, pezzo comune; righe uguali al modello, 26/12/2026) */
    ["Rimetti il nord in alto","Reset to north up","Volver a poner el norte arriba","Remettre le nord en haut","Torna a posar el nord a dalt"],
    ["Mostra o nascondi i crediti","Show or hide the credits","Mostrar u ocultar los créditos","Afficher ou masquer les crédits","Mostra o amaga els crèdits"],
    ["Mappa del mondo","World map","Mapa del mundo","Carte du monde","Mapa del món"],
    ["Grandezza del testo: {quale}","Text size: {quale}","Tamaño del texto: {quale}","Taille du texte : {quale}","Mida del text: {quale}"],
    ["normale","normal","normal","normale","normal"],
    ["grande","large","grande","grande","gran"],
    ["molto grande","very large","muy grande","très grande","molt gran"],
    /* «Qui e adesso» (adesso.js) e «Percorsi guidati» (percorsi.js), pezzi comuni: righe uguali al modello, 26/12/2026 */
    ["Qui e adesso","Here and now","Aquí y ahora","Ici et maintenant","Aquí i ara"],
    ["Che cosa vedere in questo periodo.","What to see at this time of year.","Qué ver en esta época del año.","Que voir en cette période de l'année.","Què es pot veure en aquesta època de l'any."],
    ["Mese","Month","Mes","Mois","Mes"],
    ["Dal più vicino a me","Nearest to me first","Primero lo más cercano","Du plus proche au plus lointain","Primer el més proper"],
    ["Ne mostro {n} di {m}.","Showing {n} of {m}.","Se muestran {n} de {m}.","{n} affichés sur {m}.","Se'n mostren {n} de {m}."],
    ["Niente di particolare in questo mese.","Nothing special this month.","Nada especial este mes.","Rien de particulier ce mois-ci.","Res d'especial aquest mes."],
    ["Percorsi guidati","Guided routes","Recorridos guiados","Parcours guidés","Recorreguts guiats"],
    ["Tappe: {n}","Stops: {n}","Etapas: {n}","Étapes : {n}","Etapes: {n}"],
    ["Tappa {n} di {m}","Stop {n} of {m}","Etapa {n} de {m}","Étape {n} sur {m}","Etapa {n} de {m}"],
    ["Tutti i percorsi","All routes","Todos los recorridos","Tous les parcours","Tots els recorreguts"],
    ["Apri la scheda","Open the details","Abrir la ficha","Ouvrir la fiche","Obre la fitxa"],
    ["Fonte","Source","Fuente","Source","Font"],
    /* frase propria dell'Archeologico per «Qui e adesso» */
    ['«Qui e adesso» e «Percorsi guidati»: fatti presi dalle voci, con il link in ogni voce', '“Here and now” and “Guided routes”: facts taken from the articles, with the link in each entry', '«Aquí y ahora» y «Recorridos guiados»: datos tomados de los artículos, con el enlace en cada entrada', '« Ici et maintenant » et « Parcours guidés » : faits tirés des articles, avec le lien dans chaque entrée', '«Aquí i ara» i «Recorreguts guiats»: fets presos dels articles, amb l\'enllaç a cada entrada'],
    ['Luce di solstizi ed equinozi: dove il sole si allinea con i monumenti, secondo le fonti.', 'Solstice and equinox light: where the sun lines up with monuments, according to the sources.', 'Luz de solsticios y equinoccios: donde el sol se alinea con los monumentos, según las fuentes.', 'Lumière des solstices et des équinoxes : là où le soleil s\'aligne sur les monuments, selon les sources.', 'Llum de solsticis i equinoccis: on el sol s\'alinea amb els monuments, segons les fonts.'],
  ];

  /* ---------- Nomi di tipi, epoche, civiltà e luoghi scritti a mano ---------- */
  var NOMI = [
    ['Sito archeologico', 'Archaeological site', 'Sitio arqueológico', 'Site archéologique', 'Jaciment arqueològic'],
    ['Relitto o nave antica', 'Wreck or ancient ship', 'Pecio o nave antigua', 'Épave ou navire ancien', 'Derelicte o nau antiga'],
    ['Arte rupestre', 'Rock art', 'Arte rupestre', 'Art rupestre', 'Art rupestre'], ['Città', 'City', 'Ciudad', 'Ville', 'Ciutat'],
    ['Edificio per spettacoli', 'Entertainment building', 'Edificio para espectáculos', 'Édifice de spectacle', 'Edifici d\'espectacles'],
    ['Fortezza', 'Fortress', 'Fortaleza', 'Forteresse', 'Fortalesa'], ['Fossili umani', 'Human fossils', 'Fósiles humanos', 'Fossiles humains', 'Fòssils humans'],
    ['Geoglifi', 'Geoglyphs', 'Geoglifos', 'Géoglyphes', 'Geoglifs'], ['Megaliti', 'Megaliths', 'Megalitos', 'Mégalithes', 'Megàlits'],
    ['Necropoli', 'Necropolis', 'Necrópolis', 'Nécropole', 'Necròpolis'], ['Palazzo', 'Palace', 'Palacio', 'Palais', 'Palau'],
    ['Relitto', 'Shipwreck', 'Pecio', 'Épave', 'Derelicte'], ['Resti umani', 'Human remains', 'Restos humanos', 'Restes humains', 'Restes humanes'],
    ['Santuario', 'Sanctuary', 'Santuario', 'Sanctuaire', 'Santuari'], ['Sito industriale', 'Industrial site', 'Sitio industrial', 'Site industriel', 'Lloc industrial'],
    ['Villaggio', 'Village', 'Poblado', 'Village', 'Poblat'], ['Grande città', 'Major city', 'Gran ciudad', 'Grande ville', 'Gran ciutat'],
    /* tipi dei siti minori (OpenStreetMap) */
    ['Tumulo', 'Tumulus', 'Túmulo', 'Tumulus', 'Túmul'], ['Megalito', 'Megalith', 'Megalito', 'Mégalithe', 'Megàlit'],
    ['Fortificazione', 'Fortification', 'Fortificación', 'Fortification', 'Fortificació'], ['Insediamento', 'Settlement', 'Asentamiento', 'Habitat', 'Assentament'],
    ['Città antica', 'Ancient city', 'Ciudad antigua', 'Ville antique', 'Ciutat antiga'], ['Tomba', 'Tomb', 'Tumba', 'Tombe', 'Tomba'],
    ['Villa romana', 'Roman villa', 'Villa romana', 'Villa romaine', 'Vil·la romana'], ['Villa antica', 'Ancient villa', 'Villa antigua', 'Villa antique', 'Vil·la antiga'],
    ['Tempio', 'Temple', 'Templo', 'Temple', 'Temple'], ['Luogo di culto', 'Place of worship', 'Lugar de culto', 'Lieu de culte', 'Lloc de culte'],
    ['Incisioni rupestri', 'Rock carvings', 'Grabados rupestres', 'Gravures rupestres', 'Gravats rupestres'], ['Castelliere', 'Hillfort', 'Castro', 'Castellier', 'Poblat fortificat'],
    ['Castello', 'Castle', 'Castillo', 'Château', 'Castell'], ['Terme', 'Baths', 'Termas', 'Thermes', 'Termes'],
    ['Acquedotto', 'Aqueduct', 'Acueducto', 'Aqueduc', 'Aqüeducte'], ['Teatro', 'Theatre', 'Teatro', 'Théâtre', 'Teatre'],
    ['Anfiteatro', 'Amphitheatre', 'Anfiteatro', 'Amphithéâtre', 'Amfiteatre'], ['Chiesa', 'Church', 'Iglesia', 'Église', 'Església'],
    ['Monastero', 'Monastery', 'Monasterio', 'Monastère', 'Monestir'], ['Miniera antica', 'Ancient mine', 'Mina antigua', 'Mine ancienne', 'Mina antiga'],
    ['Cava antica', 'Ancient quarry', 'Cantera antigua', 'Carrière ancienne', 'Pedrera antiga'], ['Grotta', 'Cave', 'Cueva', 'Grotte', 'Cova'],
    ['Nuraghe', 'Nuraghe', 'Nuraga', 'Nuraghe', 'Nurag'], ['Villaggio su palafitte', 'Pile-dwelling village', 'Poblado palafítico', 'Village palafittique', 'Poblat palafític'],
    ['Piramide', 'Pyramid', 'Pirámide', 'Pyramide', 'Piràmide'], ['Strada antica', 'Ancient road', 'Calzada antigua', 'Voie antique', 'Via antiga'],
    ['Sito produttivo', 'Production site', 'Sitio de producción', 'Site de production', 'Lloc de producció'],
    ['Allineamento di fosse', 'Pit alignment', 'Alineación de fosas', 'Alignement de fosses', 'Alineament de fosses'],
    /* epoche stimate dal costruttore */
    ['Paleolitico', 'Palaeolithic', 'Paleolítico', 'Paléolithique', 'Paleolític'], ['Mesolitico', 'Mesolithic', 'Mesolítico', 'Mésolithique', 'Mesolític'],
    ['Neolitico', 'Neolithic', 'Neolítico', 'Néolithique', 'Neolític'], ['età dei megaliti', 'age of the megaliths', 'época de los megalitos', 'époque des mégalithes', 'època dels megàlits'],
    ['età nuragica', 'Nuragic age', 'época nurágica', 'époque nuragique', 'època nuràgica'], ['età del rame', 'Copper Age', 'Edad del Cobre', 'âge du cuivre', 'edat del coure'],
    ['età del bronzo', 'Bronze Age', 'Edad del Bronce', 'âge du bronze', 'edat del bronze'], ['età minoica e micenea', 'Minoan and Mycenaean age', 'época minoica y micénica', 'époque minoenne et mycénienne', 'època minoica i micènica'],
    ['antico Vicino Oriente', 'ancient Near East', 'antiguo Oriente Próximo', 'Proche-Orient ancien', 'Pròxim Orient antic'],
    ['antico Egitto', 'ancient Egypt', 'antiguo Egipto', 'Égypte antique', 'antic Egipte'], ['età del ferro', 'Iron Age', 'Edad del Hierro', 'âge du fer', 'edat del ferro'],
    ['età etrusca', 'Etruscan age', 'época etrusca', 'époque étrusque', 'època etrusca'], ['età fenicio-punica', 'Phoenician-Punic age', 'época fenicio-púnica', 'époque phénico-punique', 'època fenicopúnica'],
    ['tarda antichità', 'late antiquity', 'Antigüedad tardía', 'Antiquité tardive', 'antiguitat tardana'], ['antichità classica', 'classical antiquity', 'Antigüedad clásica', 'Antiquité classique', 'antiguitat clàssica'],
    ['età greca', 'Greek age', 'época griega', 'époque grecque', 'època grega'], ['età celtica', 'Celtic age', 'época celta', 'époque celtique', 'època celta'],
    ['età romana', 'Roman period', 'época romana', 'époque romaine', 'època romana'], ['età bizantina', 'Byzantine period', 'época bizantina', 'époque byzantine', 'època bizantina'],
    ['civiltà maya', 'Maya civilisation', 'civilización maya', 'civilisation maya', 'civilització maia'],
    ['Medioevo', 'Middle Ages', 'Edad Media', 'Moyen Âge', 'Edat mitjana'], ['età azteca', 'Aztec age', 'época azteca', 'époque aztèque', 'època asteca'],
    ['età inca', 'Inca age', 'época inca', 'époque inca', 'època inca'], ['preistoria', 'prehistory', 'prehistoria', 'préhistoire', 'prehistòria'],
    ['età antica', 'antiquity', 'Antigüedad', 'Antiquité', 'antiguitat'],
    ['periodo Jōmon (Giappone)', 'Jōmon period (Japan)', 'periodo Jōmon (Japón)', 'période Jōmon (Japon)', 'període Jōmon (Japó)'],
    ['periodo Yayoi (Giappone)', 'Yayoi period (Japan)', 'periodo Yayoi (Japón)', 'période Yayoi (Japon)', 'període Yayoi (Japó)'],
    ['periodo Kofun (Giappone)', 'Kofun period (Japan)', 'periodo Kofun (Japón)', 'période Kofun (Japon)', 'període Kofun (Japó)'],
    /* civiltà delle schede dell'Atlante */
    ['Achemenidi', 'Achaemenids', 'Aqueménidas', 'Achéménides', 'Aquemènides'], ['Anglosassoni', 'Anglo-Saxons', 'Anglosajones', 'Anglo-Saxons', 'Anglosaxons'],
    ['Akhenaton', 'Akhenaten', 'Akenatón', 'Akhenaton', 'Akhenaton'], ['Antico Regno', 'Old Kingdom', 'Reino Antiguo', 'Ancien Empire', 'Imperi Antic'],
    ['Nuovo Regno', 'New Kingdom', 'Reino Nuevo', 'Nouvel Empire', 'Imperi Nou'], ['Ramses II', 'Ramesses II', 'Ramsés II', 'Ramsès II', 'Ramsès II'],
    ['Assiri', 'Assyrians', 'Asirios', 'Assyriens', 'Assiris'], ['Aztechi', 'Aztecs', 'Aztecas', 'Aztèques', 'Asteques'], ['Mexica', 'Mexica', 'Mexicas', 'Mexicas', 'Mexiques'],
    ['Babilonesi', 'Babylonians', 'Babilonios', 'Babyloniens', 'Babilonis'], ['Buddhismo cinese', 'Chinese Buddhism', 'Budismo chino', 'Bouddhisme chinois', 'Budisme xinès'],
    ['Buddhismo del Gandhara', 'Buddhism of Gandhara', 'Budismo de Gandhara', 'Bouddhisme du Gandhara', 'Budisme de Gandhara'],
    ['Buddhismo indiano', 'Indian Buddhism', 'Budismo indio', 'Bouddhisme indien', 'Budisme indi'],
    ['Cacciatori-raccoglitori', 'Hunter-gatherers', 'Cazadores-recolectores', 'Chasseurs-cueilleurs', 'Caçadors-recol·lectors'],
    ['Califfato di Cordova', 'Caliphate of Córdoba', 'Califato de Córdoba', 'Califat de Cordoue', 'Califat de Còrdova'],
    ['Cicladici', 'Cycladic people', 'Cicládicos', 'Cycladiques', 'Ciclàdics'],
    ['Civiltà della valle dell\'Indo', 'Indus Valley civilisation', 'Civilización del valle del Indo', 'Civilisation de la vallée de l\'Indus', 'Civilització de la vall de l\'Indus'],
    ['Civiltà di Caral', 'Caral civilisation', 'Civilización de Caral', 'Civilisation de Caral', 'Civilització de Caral'],
    ['Civiltà nuragica', 'Nuragic civilisation', 'Civilización nurágica', 'Civilisation nuragique', 'Civilització nuràgica'],
    ['Coloni inglesi', 'English settlers', 'Colonos ingleses', 'Colons anglais', 'Colons anglesos'], ['Colonia inglese', 'English colony', 'Colonia inglesa', 'Colonie anglaise', 'Colònia anglesa'],
    ['Cultura Chavín', 'Chavín culture', 'Cultura chavín', 'Culture de Chavín', 'Cultura Chavín'], ['Cultura Moche', 'Moche culture', 'Cultura moche', 'Culture moche', 'Cultura moche'],
    ['Cultura Nazca', 'Nazca culture', 'Cultura nazca', 'Culture nazca', 'Cultura nazca'],
    ['Cultura del Mississippi', 'Mississippian culture', 'Cultura misisipiana', 'Culture mississippienne', 'Cultura del Mississipí'],
    ['Cultura di Hallstatt', 'Hallstatt culture', 'Cultura de Hallstatt', 'Culture de Hallstatt', 'Cultura de Hallstatt'],
    ['Cultura di San Agustín', 'San Agustín culture', 'Cultura de San Agustín', 'Culture de San Agustín', 'Cultura de San Agustín'],
    ['Cultura di Varna', 'Varna culture', 'Cultura de Varna', 'Culture de Varna', 'Cultura de Varna'],
    ['Dinastia Qin', 'Qin dynasty', 'Dinastía Qin', 'Dynastie Qin', 'Dinastia Qin'], ['Dinastia Sailendra', 'Sailendra dynasty', 'Dinastía Sailendra', 'Dynastie Sailendra', 'Dinastia Sailendra'],
    ['Dinastia Saudeleur', 'Saudeleur dynasty', 'Dinastía Saudeleur', 'Dynastie Saudeleur', 'Dinastia Saudeleur'], ['Dinastia Shang', 'Shang dynasty', 'Dinastía Shang', 'Dynastie Shang', 'Dinastia Shang'],
    ['Dinastia Zagwe', 'Zagwe dynasty', 'Dinastía Zagüe', 'Dynastie Zagwé', 'Dinastia Zagwe'], ['Etruschi', 'Etruscans', 'Etruscos', 'Étrusques', 'Etruscs'],
    ['Età contemporanea', 'Contemporary age', 'Edad contemporánea', 'Époque contemporaine', 'Edat contemporània'],
    ['Età del bronzo anatolica', 'Anatolian Bronze Age', 'Edad del Bronce anatólica', 'Âge du bronze anatolien', 'Edat del bronze anatòlica'],
    ['Età del bronzo del Sud-est asiatico', 'Bronze Age of South-East Asia', 'Edad del Bronce del Sudeste Asiático', 'Âge du bronze de l\'Asie du Sud-Est', 'Edat del bronze del Sud-est asiàtic'],
    ['Fenici', 'Phoenicians', 'Fenicios', 'Phéniciens', 'Fenicis'], ['Punici', 'Punics', 'Púnicos', 'Puniques', 'Púnics'],
    ['Giudaismo del Secondo Tempio', 'Second Temple Judaism', 'Judaísmo del Segundo Templo', 'Judaïsme du Second Temple', 'Judaisme del Segon Temple'],
    ['Giudei', 'Judaeans', 'Judíos', 'Judéens', 'Jueus'], ['Greci', 'Greeks', 'Griegos', 'Grecs', 'Grecs'],
    ['Media età della pietra', 'Middle Stone Age', 'Edad de Piedra Media', 'Middle Stone Age', 'Edat de pedra mitjana'],
    ['Impero Maurya e successori', 'Maurya Empire and successors', 'Imperio Maurya y sucesores', 'Empire maurya et successeurs', 'Imperi Maurya i successors'],
    ['Impero Vijayanagara', 'Vijayanagara Empire', 'Imperio Vijayanagara', 'Empire de Vijayanagara', 'Imperi Vijayanagara'],
    ['Impero khmer', 'Khmer Empire', 'Imperio jemer', 'Empire khmer', 'Imperi khmer'],
    ['Impero persiano achemenide', 'Achaemenid Persian Empire', 'Imperio persa aqueménida', 'Empire perse achéménide', 'Imperi persa aquemènida'],
    ['Inca', 'Inca', 'Incas', 'Incas', 'Inques'], ['Indo-Greci', 'Indo-Greeks', 'Indogriegos', 'Indo-Grecs', 'Indogrecs'],
    ['Inghilterra dei Tudor', 'Tudor England', 'Inglaterra de los Tudor', 'Angleterre des Tudor', 'Anglaterra dels Tudor'], ['Ittiti', 'Hittites', 'Hititas', 'Hittites', 'Hitites'],
    ['Kushana', 'Kushans', 'Kushán', 'Kouchans', 'Kuixans'], ['Lucani', 'Lucanians', 'Lucanos', 'Lucaniens', 'Lucans'],
    ['Macedoni', 'Macedonians', 'Macedonios', 'Macédoniens', 'Macedonis'], ['Maya', 'Maya', 'Mayas', 'Mayas', 'Maies'], ['Micenei', 'Mycenaeans', 'Micénicos', 'Mycéniens', 'Micènics'],
    ['Minoici', 'Minoans', 'Minoicos', 'Minoens', 'Minoics'], ['Mixtechi', 'Mixtecs', 'Mixtecos', 'Mixtèques', 'Mixteques'], ['Nabatei', 'Nabataeans', 'Nabateos', 'Nabatéens', 'Nabateus'],
    ['Neolitico ed età del bronzo', 'Neolithic and Bronze Age', 'Neolítico y Edad del Bronce', 'Néolithique et âge du bronze', 'Neolític i edat del bronze'],
    ['Neolitico maltese', 'Maltese Neolithic', 'Neolítico maltés', 'Néolithique maltais', 'Neolític maltès'],
    ['Neolitico preceramico', 'Pre-Pottery Neolithic', 'Neolítico precerámico', 'Néolithique précéramique', 'Neolític preceràmic'],
    ['Olmechi', 'Olmecs', 'Olmecas', 'Olmèques', 'Olmeques'], ['Osci', 'Oscans', 'Oscos', 'Osques', 'Oscs'],
    ['Paleolitico superiore', 'Upper Palaeolithic', 'Paleolítico superior', 'Paléolithique supérieur', 'Paleolític superior'],
    ['Aurignaziano', 'Aurignacian', 'Auriñaciense', 'Aurignacien', 'Aurinyacià'], ['Palmireni', 'Palmyrenes', 'Palmirenos', 'Palmyréniens', 'Palmirens'],
    ['Periodo Jōmon', 'Jōmon period', 'Periodo Jōmon', 'Période Jōmon', 'Període Jōmon'], ['Periodo Kofun', 'Kofun period', 'Periodo Kofun', 'Période Kofun', 'Període Kofun'],
    ['Polinesiani', 'Polynesians', 'Polinesios', 'Polynésiens', 'Polinesis'],
    ['Popoli Pueblo ancestrali', 'Ancestral Pueblo peoples', 'Pueblos ancestrales', 'Peuples pueblos ancestraux', 'Pobles pueblo ancestrals'],
    ['Popoli del delta interno del Niger', 'Peoples of the Inner Niger Delta', 'Pueblos del delta interior del Níger', 'Peuples du delta intérieur du Niger', 'Pobles del delta interior del Níger'],
    ['Popoli preistorici del Sahara', 'Prehistoric peoples of the Sahara', 'Pueblos prehistóricos del Sahara', 'Peuples préhistoriques du Sahara', 'Pobles prehistòrics del Sàhara'],
    ['Primi Australiani', 'First Australians', 'Primeros australianos', 'Premiers Australiens', 'Primers australians'],
    ['Primi abitanti delle Americhe', 'First inhabitants of the Americas', 'Primeros habitantes de América', 'Premiers habitants des Amériques', 'Primers habitants d\'Amèrica'],
    ['Primi ominidi', 'Early hominins', 'Primeros homínidos', 'Premiers hominidés', 'Primers homínids'],
    ['Regno Chimú', 'Chimú kingdom', 'Reino chimú', 'Royaume chimú', 'Regne chimú'], ['Regno di Aksum', 'Kingdom of Aksum', 'Reino de Aksum', 'Royaume d\'Aksoum', 'Regne d\'Axum'],
    ['Regno di Anuradhapura', 'Kingdom of Anuradhapura', 'Reino de Anuradhapura', 'Royaume d\'Anuradhapura', 'Regne d\'Anuradhapura'],
    ['Regno di Erode', 'Kingdom of Herod', 'Reino de Herodes', 'Royaume d\'Hérode', 'Regne d\'Herodes'], ['Regno di Kush', 'Kingdom of Kush', 'Reino de Kush', 'Royaume de Koush', 'Regne de Kush'],
    ['Regno di Silla', 'Kingdom of Silla', 'Reino de Silla', 'Royaume de Silla', 'Regne de Silla'], ['Regno di Svezia', 'Kingdom of Sweden', 'Reino de Suecia', 'Royaume de Suède', 'Regne de Suècia'],
    ['Rivoluzione industriale', 'Industrial Revolution', 'Revolución Industrial', 'Révolution industrielle', 'Revolució Industrial'],
    ['Romani', 'Romans', 'Romanos', 'Romains', 'Romans'], ['Rus\' medievale', 'Medieval Rus\'', 'Rus medieval', 'Rus\' médiévale', 'Rus medieval'],
    ['Sanniti', 'Samnites', 'Samnitas', 'Samnites', 'Samnites'], ['Sogdiani', 'Sogdians', 'Sogdianos', 'Sogdiens', 'Sogdians'], ['Sumeri', 'Sumerians', 'Sumerios', 'Sumériens', 'Sumeris'],
    ['Tarda età del bronzo', 'Late Bronze Age', 'Edad del Bronce tardía', 'Âge du bronze final', 'Edat del bronze final'],
    ['Via della Seta', 'Silk Road', 'Ruta de la Seda', 'Route de la soie', 'Ruta de la Seda'], ['Vichinghi', 'Vikings', 'Vikingos', 'Vikings', 'Vikings'],
    ['Zapotechi', 'Zapotecs', 'Zapotecas', 'Zapotèques', 'Zapoteques'],
    /* luoghi che gli archivi chiamano in altro modo */
    ['Pompei', 'Pompeii', 'Pompeya', 'Pompéi', 'Pompeia'], ['Babilonia', 'Babylon', 'Babilonia', 'Babylone', 'Babilònia'],
    ['Cisgiordania', 'West Bank', 'Cisjordania', 'Cisjordanie', 'Cisjordània'], ['Oceano Atlantico', 'Atlantic Ocean', 'Océano Atlántico', 'Océan Atlantique', 'Oceà Atlàntic'],
    ['Creta', 'Crete', 'Creta', 'Crète', 'Creta'], ['Santorini', 'Santorini', 'Santorini', 'Santorin', 'Santorí'], ['Orcadi', 'Orkney', 'Orcadas', 'Orcades', 'Òrcades'],
    ['Palestina', 'Palestine', 'Palestina', 'Palestine', 'Palestina'], ['Micronesia', 'Micronesia', 'Micronesia', 'Micronésie', 'Micronèsia'],
    ['Stati Uniti', 'United States', 'Estados Unidos', 'États-Unis', 'Estats Units'], ['Corea del Sud', 'South Korea', 'Corea del Sur', 'Corée du Sud', 'Corea del Sud'],
    ['Cina', 'China', 'China', 'Chine', 'Xina'], ['Regno Unito', 'United Kingdom', 'Reino Unido', 'Royaume-Uni', 'Regne Unit']
  ];

  /* Parole che compaiono nelle datazioni scritte a mano. */
  var FRASI_DATA = [
    ['edifici principali', 'main buildings', 'edificios principales', 'édifices principaux', 'edificis principals'],
    ['giochi dal', 'games from', 'juegos desde el', 'jeux depuis', 'jocs des del'],
    ['palazzo dal', 'palace from', 'palacio desde el', 'palais depuis', 'palau des del'],
    ['sepolta intorno al', 'buried around', 'sepultada hacia el', 'ensevelie vers', 'sepultada cap al'],
    ['tombe reali del', 'royal tombs of the', 'tumbas reales del', 'tombes royales du', 'tombes reials del'],
    ['resti soprattutto romani', 'remains mostly Roman', 'restos sobre todo romanos', 'vestiges surtout romains', 'restes sobretot romanes'],
    ['capitale assira dal', 'Assyrian capital from', 'capital asiria desde el', 'capitale assyrienne depuis', 'capital assíria des del'],
    ['per duemila anni', 'for two thousand years', 'durante dos mil años', 'pendant deux mille ans', 'durant dos mil anys'],
    ['datazione discussa', 'dating debated', 'datación discutida', 'datation débattue', 'datació discutida'],
    ['posizione approssimata', 'approximate position', 'posición aproximada', 'position approximative', 'posició aproximada'],
    ['massimo splendore', 'heyday', 'máximo esplendor', 'apogée', 'màxim esplendor'],
    ['età romana', 'Roman period', 'época romana', 'époque romaine', 'època romana'],
    ['età bizantina', 'Byzantine period', 'época bizantina', 'époque byzantine', 'època bizantina'],
    ['tradizione', 'traditional date', 'tradición', 'tradition', 'tradició'],
    ['pitture', 'paintings', 'pinturas', 'peintures', 'pintures'],
    ['apice', 'peak', 'apogeo', 'apogée', 'apogeu'],
    ['inizio', 'early', 'principios del', 'début du', 'inicis del'],
    ['fine', 'late', 'finales del', 'fin du', 'finals del'],
    ['oggi', 'today', 'hoy', 'aujourd\'hui', 'avui']
  ];

  function vuote() {
    var out = {};
    ALTRE.forEach(function (l) { out[l] = {}; });
    return out;
  }
  function tavola(lista, minuscola) {
    var out = vuote();
    lista.forEach(function (v) {
      var k = minuscola ? v[0].toLowerCase() : v[0];
      ALTRE.forEach(function (l, i) { if (v[i + 1]) out[l][k] = v[i + 1]; });
    });
    return out;
  }
  function tavolaMinuscola(lista) { return tavola(lista, true); }
  var T = tavola(VOCI), N = tavolaMinuscola(NOMI);
  var scaricati = vuote(), nomiSiti = vuote(), soloInglese = {};

  function imposta(codice) { attuale = CODICI.indexOf(codice) !== -1 ? codice : 'it'; return attuale; }

  /* «d'» davanti a vocale in catalano e francese: lo decide il pezzo comune elisione.js (Metodo Atlanti, 25/12/2026), caricato
     prima di questo file. Catalano: «Més fotografies d'Empúries», «1 d'11», ma «de Iowa», «de Huelva», «de Stuttgart» e
     «de Hiroshima» (h aspirata dei nomi stranieri non adattati, IEC 4.1.2c); «d'Hondarribia», «d'Hammurabi» (h muta). */
  function elideix(valore, lingua) { return Elisione.serve(valore, lingua); }

  /* Traduce un testo dell'interfaccia; {nome} viene sostituito con il valore dato. */
  function t(testo, valori) {
    var r = (attuale !== 'it' && T[attuale][testo]) || testo;
    if (valori && (attuale === 'ca' || attuale === 'fr')) r = Elisione.prima(r, valori, attuale);
    if (valori) r = davantiAiNumeri(r.replace(/\{(\w+)\}/g, function (m, k) { return valori[k] !== undefined ? valori[k] : m; }));
    return r;
  }

  /* L'articolo davanti a un numero scritto in cifre (29/12/2026: «Annunciata il 11 novembre» nelle Scoperte recenti).
     Italiano: «l'8», «l'11», «l'80», «l'800», «l'8.000» si leggono con una vocale (otto, undici, ottanta…): «il 8» → «l'8»,
     «dal 11» → «dall'11», anche «nel», «del», «al», «sul». Catalano: «l'1 de gener», «l'11 de novembre» (u, onze), anche
     «de l'», «a l'», «per l'». Francese: «le 1er janvier». Elisione.js (pezzo comune) guarda solo le lettere, non le cifre. */
  var MESI_FR = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre';
  function davantiAiNumeri(r) {
    if (attuale === 'it') {
      var N = "(8\\d{0,2}(?:\\.\\d{3})?|11(?:\\.\\d{3})?)(?!\\d)";
      return r.replace(new RegExp('(^|[^\\wÀ-ÿ])(al|dal|nel|del|sul|Al|Dal|Nel|Del|Sul) ' + N, 'g'), "$1$2l'$3")
        .replace(new RegExp('(^|[^\\wÀ-ÿ])il ' + N, 'g'), "$1l'$2").replace(new RegExp('(^|[^\\wÀ-ÿ])Il ' + N, 'g'), "$1L'$2");
    }
    if (attuale === 'ca') {
      return r.replace(/(^|[^\wÀ-ÿ])([Ee])l (1|11) de /g, function (m, prima, e, n) { return prima + (e === 'E' ? 'L' : 'l') + "'" + n + ' de '; })
        .replace(/(^|[^\wÀ-ÿ])([Dd])el (1|11) de /g, "$1$2e l'$3 de ")
        .replace(/(^|[^\wÀ-ÿ])([Aa])l (1|11) de /g, "$1$2 l'$3 de ")
        .replace(/(^|[^\wÀ-ÿ])([Pp])el (1|11) de /g, "$1$2er l'$3 de ");
    }
    if (attuale === 'fr') return r.replace(new RegExp('(^|[^\\wÀ-ÿ])(le|Le|du|au|Du|Au) 1 (' + MESI_FR + ')', 'g'), '$1$2 1er $3');
    return r;
  }

  /* Riceve i nomi scaricati dagli archivi (dati/nomi_tr.json). */
  function carica(dati) {
    if (!dati) return;
    ALTRE.forEach(function (l) {
      scaricati[l] = (dati.nomi && dati.nomi[l]) || {};
      nomiSiti[l] = (dati.siti && dati.siti[l]) || {};
    });
    soloInglese = {};
    (dati.nomeInglese || []).forEach(function (id) { soloInglese[id] = 1; });
  }

  /* I nomi tradotti arrivano un file per lingua (dati/nomi/xx.json, preparati da strumenti/prepara_app.py):
     all'avvio solo quello della lingua scelta, gli altri subito dopo (servono alla ricerca in tutte le lingue). */
  function caricaLingua(l, dati) {
    if (!dati || ALTRE.indexOf(l) === -1) return;
    scaricati[l] = dati.nomi || {};
    nomiSiti[l] = dati.siti || {};
  }
  function caricaInglese(lista) {
    soloInglese = {};
    (lista || []).forEach(function (id) { soloInglese[id] = 1; });
  }

  /* Nomi di regola dell'Atlante, solo in italiano e in catalano («Castello di Leicester» per «Leicester Castle»: strumenti/nomi_regola.py
     → dati/nomi/regola-it.json, regola-ca.json), per i luoghi che negli archivi non hanno il nome in quella lingua.
     Non sono il nome del luogo: l'app li mostra a parte, con la loro etichetta, e la ricerca li trova. Il nome vero vince sempre. */
  var regola = { it: {}, ca: {} };
  function caricaRegola(l, dati) {
    if (regola[l] && dati && typeof dati === 'object' && !Array.isArray(dati)) regola[l] = dati;
  }
  function nomeRegola(id) {
    var r = regola[attuale];
    if (!r || !Object.prototype.hasOwnProperty.call(r, id)) return '';
    if (attuale === 'it' ? !soloInglese[id] : nomiSiti.ca[id]) return '';
    return String(r[id] || '');
  }

  function unNome(parola) {
    var k = parola.toLowerCase();
    var r = N[attuale][k] || scaricati[attuale][k];
    if (!r) return parola;
    /* se in italiano comincia con la maiuscola, anche la traduzione */
    return parola.charAt(0) !== parola.charAt(0).toLowerCase() ? r.charAt(0).toUpperCase() + r.slice(1) : r;
  }

  /* Traduce il nome di un paese, di un tipo di sito, di una civiltà o di un periodo.
     Funziona anche con più nomi insieme: «Italia / Austria», «Osci, Sanniti, Romani», «Grecia (Creta)». */
  function nome(testo) {
    testo = String(testo == null ? '' : testo);
    if (attuale === 'it' || !testo) return testo;
    var k = testo.toLowerCase();
    if (N[attuale][k] || scaricati[attuale][k]) return unNome(testo);
    return testo.split(/(\s*[,;\/]\s*|\s*\(|\))/).map(function (pezzo, i) {
      return i % 2 ? pezzo : unNome(pezzo);
    }).join('');
  }

  /* Tutti i nomi di una scheda nelle altre lingue (inglese, castigliano, francese, catalano): servono alla ricerca,
     che deve trovare «Knossos», «Pompéi» o «Empúries» qualunque sia la lingua dell'app. */
  function nomiSitoOvunque(id, inItaliano) {
    var chiave = String(inItaliano).toLowerCase(), fatti = [];
    ALTRE.forEach(function (l) {
      var n = nomiSiti[l][id] || N[l][chiave];
      if (n && fatti.indexOf(n) === -1) fatti.push(n);
    });
    ['it', 'ca'].forEach(function (l) {   // anche «Castello di Leicester», se il nome di regola è già arrivato
      var n = Object.prototype.hasOwnProperty.call(regola[l], id) && regola[l][id];
      if (n && fatti.indexOf(n) === -1) fatti.push(n);
    });
    return fatti;
  }

  /* Nome di una scheda dell'Atlante nella lingua attuale (titolo della pagina di Wikipedia in quella lingua). */
  function nomeSito(id, inItaliano) {
    if (attuale === 'it') return inItaliano;
    return nomiSiti[attuale][id] || N[attuale][String(inItaliano).toLowerCase()] || inItaliano;
  }

  /* Nome di una scheda in una lingua qualsiasi, anche diversa da quella dell'app («» se gli archivi non lo hanno):
     serve al traduttore automatico, che al posto del nome di partenza deve rimettere quello della lingua di arrivo. */
  function nomeSitoIn(l, id, inItaliano) {
    if (l === 'it') return String(inItaliano || '');
    if (ALTRE.indexOf(l) === -1) return '';
    return (nomiSiti[l] || {})[id] || N[l][String(inItaliano).toLowerCase()] || '';
  }

  /* In che lingua è il nome che nomeSito restituisce: quella dell'app se gli archivi lo hanno,
     altrimenti l'italiano, o l'inglese per i siti che non hanno un nome italiano. */
  function linguaNomeSito(id) {
    if (attuale !== 'it' && nomiSiti[attuale][id]) return attuale;
    return soloInglese[id] ? 'en' : 'it';
  }

  function numero(n) {
    try { return Number(n).toLocaleString(LOCALI[attuale]); } catch (e) { return String(n); }
  }

  var ROMANI = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  function daRomano(r) {
    var tot = 0;
    for (var i = 0; i < r.length; i++) {
      var v = ROMANI[r.charAt(i)], dopo = ROMANI[r.charAt(i + 1)] || 0;
      tot += v < dopo ? -v : v;
    }
    return tot;
  }
  function ordinaleInglese(n) {
    var u = n % 10, d = n % 100;
    return n + (u === 1 && d !== 11 ? 'st' : u === 2 && d !== 12 ? 'nd' : u === 3 && d !== 13 ? 'rd' : 'th');
  }
  function secoli(romani, parola) {       // parola: 0 secolo abbreviato, 1 secolo, 2 millennio
    var lista = romani.split('–');
    var nomi = { en: ['c.', 'century', 'millennium'], es: ['s.', 'siglo', 'milenio'], fr: ['s.', 'siècle', 'millénaire'],
      ca: ['s.', 'segle', 'mil·lenni'] }[attuale];
    if (attuale === 'en') return lista.map(function (r) { return ordinaleInglese(daRomano(r)); }).join('–') + ' ' + nomi[parola];
    if (attuale === 'es' || attuale === 'ca') return parola === 2 ? lista.join('–') + ' ' + nomi[2] : nomi[parola] + ' ' + lista.join('–');
    return lista.map(function (r) { return r + (r === 'I' ? 'er' : 'e'); }).join('–') + ' ' + nomi[parola];
  }
  function cifre(testo) {                 // 36.000 -> 36,000 (en) o 36 000 (fr); 3,2 -> 3.2 (en); in catalano come in italiano
    if (attuale === 'en') return testo.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1§').replace(/(\d),(\d)/g, '$1.$2').replace(/§/g, ',');
    if (attuale === 'fr') return testo.replace(/(\d)\.(?=\d{3}(?!\d))/g, '$1 ');   // 1.800.000 → tutti i punti
    return testo;
  }

  /* Traduce una datazione scritta in italiano: «VII–VI sec. a.C. – 79 d.C.», «circa 36.000 anni fa»,
     «epoca stimata dalla descrizione: Medioevo», «969 d.C.»… */
  function data(testo) {
    testo = String(testo == null ? '' : testo);
    if (attuale === 'it' || !testo) return testo;
    var m = /^(epoca stimata dalla descrizione|periodo registrato negli archivi): (.+)$/.exec(testo);
    if (m) return t(m[1]) + (attuale === 'fr' ? ' : ' : ': ') + nome(m[2]);
    m = /^(.*) \((stima|anno indicativo del naufragio o della costruzione)\)$/.exec(testo);
    if (m) return data(m[1]) + ' (' + t(m[2]) + ')';
    var L = attuale, x = testo;
    var frasi = FRASI_DATA.map(function (v) { return [v[0], v[ALTRE.indexOf(L) + 1]]; });
    frasi.forEach(function (f) {
      x = x.replace(new RegExp('(^|[^a-zà-ú])' + f[0] + '(?![a-zà-ú])', 'g'), function (tutto, prima) { return prima + f[1]; });
    });
    /* «circa 36.000 anni fa», «da 36.000 a 13.000 anni fa», «3,2 milioni di anni fa» */
    x = x.replace(/((?:da )?(?:circa )?)([\d.,]+(?:[–-][\d.,]+| a [\d.,]+)?) (milion[ei] di )?anni fa( circa)?/g,
      function (tutto, prima, quanto, milioni, dopo) {
        var circa = /circa/.test(prima) || dopo, da = /^da /.test(prima);
        quanto = quanto.replace(' a ', '–');
        var appr = circa ? { en: 'about ', es: 'unos ', fr: 'environ ', ca: 'uns ' }[L] : '';
        var uno = quanto === '1';
        var unita = milioni ? { en: ' million years', es: uno ? ' millón de años' : ' millones de años', fr: uno ? ' million d\'années' : ' millions d\'années',
          ca: uno ? ' milió d\'anys' : ' milions d\'anys' }[L]
          : { en: ' years', es: ' años', fr: ' ans', ca: ' anys' }[L];
        var corpo = appr + quanto + unita;
        /* un intervallo («da 36.000 a 13.000 anni fa») è «fra 36.000 e 13.000 anni fa», non «da 36.000–13.000 anni fa» */
        var estremi = quanto.split('–');
        if (estremi.length === 2) {
          var e = { en: ['between ', ' and '], es: ['entre ', ' y '], fr: ['entre ', ' et '], ca: ['entre ', ' i '] }[L];
          corpo = e[0] + appr + estremi[0] + e[1] + estremi[1] + unita;
          da = false;
        }
        if (L === 'en') return (da ? 'from ' : '') + corpo + ' ago';
        if (L === 'es') return (da ? 'desde ' : '') + 'hace ' + corpo;
        if (L === 'ca') return (da ? 'des de ' : '') + 'fa ' + corpo;
        return da ? 'depuis ' + corpo : 'il y a ' + corpo;      // «depuis environ 50 000 ans», non «depuis il y a»
      });
    /* «dal 1200 al 1300»: in francese «de 1200 à 1300» (non «depuis 1200 au 1300») */
    x = x.replace(/\bdal(?:l['’]| )(\d[\d.]*(?: [ad]\.C\.)?) al (?=\d)/g, function (tutto, a) {
      return { en: 'from ' + a + ' to ', es: 'del ' + a + ' al ', fr: 'de ' + a + ' à ', ca: 'del ' + a + ' al ' }[L];
    });
    /* «dal VI sec. a.C. al V d.C.»: il secondo secolo sottinteso è un secolo anche lui */
    x = x.replace(/ al ([IVXLC]+) (?=[ad]\.C\.)/g, ' al $1 sec. ');
    x = x.replace(/\b((?:[IVXLC]+)(?:–[IVXLC]+)*) sec\./g, function (tutto, r) { return secoli(r, 0); });
    x = x.replace(/\b((?:[IVXLC]+)(?:–[IVXLC]+)*) secolo/g, function (tutto, r) { return secoli(r, 1); });
    x = x.replace(/\b((?:[IVXLC]+)(?:–[IVXLC]+)*) millennio/g, function (tutto, r) { return secoli(r, 2); });
    x = x.replace(/\banni (\d{2,4})/g, function (tutto, a) { return { en: a + 's', es: 'años ' + a, fr: 'années ' + a, ca: 'dècada del ' + a }[L]; });
    /* un intervallo di secoli è «del s. VI aC al s. V dC» (catalano), «del s. VI a. C. al…» (castigliano), «du VIe s. au…»
       (francese): «des del», «desde el», «depuis le» valgono solo per «a partire da» */
    if (L === 'ca' || L === 'es' || L === 'fr') {
      x = x.replace(/\bdal(?:l['’]| )(?=[^,;()]*? al (?:s\. |segle |siglo |mil·lenni |milenio )?[IVXLC\d])/g, { ca: 'del ', es: 'del ', fr: 'du ' }[L]);
    }
    x = x.replace(/\b(?:dall['’]|dal )(?=\d+(?:st|nd|rd|th)|[IVXLC]+e)/g, { en: 'from the ', es: 'desde el ', fr: 'depuis le ', ca: 'des del ' }[L])
      .replace(/\bdall['’]/g, { en: 'from ', es: 'desde el ', fr: 'depuis ', ca: 'des del ' }[L])
      .replace(/\bdal /g, { en: 'from ', es: 'desde el ', fr: 'depuis ', ca: 'des del ' }[L])
      .replace(/ al (?=[IVXLC\d])/g, { en: ' to ', es: ' al ', fr: ' au ', ca: ' al ' }[L])
      .replace(/ circa(?=$| [–-]|[,;)]| \()/g, { en: ' approx.', es: ' aprox.', fr: ' env.', ca: ' aprox.' }[L])
      .replace(/\bcirca /g, { en: 'about ', es: 'unos ', fr: 'environ ', ca: 'cap al ' }[L])
      .replace(/a\.C\./g, { en: 'BC', es: 'a. C.', fr: 'av. J.-C.', ca: 'aC' }[L])
      .replace(/d\.C\./g, { en: 'AD', es: 'd. C.', fr: 'apr. J.-C.', ca: 'dC' }[L]);
    /* in catalano gli anni non hanno il punto delle migliaia: «el 3000 aC» (IEC), ma «fa 14.000 anys» sì (misura vera, 25/12/2026) */
    if (L === 'ca') x = x.replace(/(^|[^\d.,])(\d)\.(\d{3})(?= [ad]C\b)/g, '$1$2$3');
    return cifre(L === 'ca' ? preposizioni(x) : x);
  }

  /* Preposizioni davanti agli anni nelle frasi composte («documentato dal {da} al {a}»):
     italiano «da 12.000 anni fa» (non «dal 12.000 anni fa»), «dall'1 a.C.», «all'800 d.C.»;
     catalano «des de fa 12.000 anys», «des de l'1 aC», «fins a l'11 dC» (ma «del 800»: vuit-cents);
     francese «d'il y a 12 000 ans», «remonter le site à 14 000 ans». */
  function preposizioni(x) {
    x = String(x);
    if (attuale === 'it') {
      x = x.replace(/\b(dal|al|il) (?=[\d.,]+ (?:milion[ei] di )?anni fa)/g, function (m, p) { return { dal: 'da ', al: 'a ', il: '' }[p]; });
      return x.replace(/\b(dal|al|il|del|nel) (?=8|11?(?![\d]|\.\d)|11\.\d{3}(?!\d))/g, function (m, p) {
        return { dal: 'dall\'', al: 'all\'', il: 'l\'', del: 'dell\'', nel: 'nell\'' }[p];
      });
    }
    if (attuale === 'ca') {
      x = x.replace(/\b(des del|fins al|al|del) (?=fa \d)/g, function (m, p) { return { 'des del': 'des de ', 'fins al': 'fins a ', al: 'a ', del: 'de ' }[p]; });
      return x.replace(/\b(des del|fins al|del|al|el) (\d\S*)/g, function (m, p, n) {
        if (!elideix(n, 'ca')) return m;
        return { 'des del': 'des de l\'', 'fins al': 'fins a l\'', del: 'de l\'', al: 'a l\'', el: 'l\'' }[p] + n;
      });
    }
    if (attuale === 'fr') return x.replace(/\bde il y a /g, 'd\'il y a ').replace(/ à il y a /g, ' à ');   // «remonter à 14 000 ans»
    return x;
  }

  return {
    CODICI: CODICI, NOMI_LINGUE: NOMI_LINGUE, imposta: imposta, attuale: function () { return attuale; },
    locale: function () { return LOCALI[attuale]; },
    t: t, nome: nome, nomeSito: nomeSito, nomeSitoIn: nomeSitoIn, preposizioni: preposizioni, nomiSitoOvunque: nomiSitoOvunque, linguaNomeSito: linguaNomeSito, data: data, numero: numero, carica: carica, caricaLingua: caricaLingua, caricaInglese: caricaInglese, caricaRegola: caricaRegola, nomeRegola: nomeRegola, ALTRE: ALTRE,
    voci: function () { return VOCI; },
    tabelle: function () { return { VOCI: VOCI, NOMI: NOMI, FRASI_DATA: FRASI_DATA }; }   // per le prove
  };
})();
if (typeof module !== 'undefined') module.exports = Lingue;
