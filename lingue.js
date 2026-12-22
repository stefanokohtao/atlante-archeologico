/* Lingue dell'Atlante: italiano (lingua di partenza), inglese, castellano e francese.
   Ogni voce è scritta così: [italiano, inglese, castellano, francese].
   Niente mappa e niente rete: così si può provare in automatico. */
var Lingue = (function () {
  'use strict';

  var CODICI = ['it', 'en', 'es', 'fr'];
  var NOMI_LINGUE = { it: 'Italiano', en: 'English', es: 'Castellano', fr: 'Français' };
  var LOCALI = { it: 'it-IT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR' };
  var attuale = 'it';

  /* ---------- Testi dell'interfaccia ---------- */
  var VOCI = [
    ['Traduzione automatica dall\'inglese: in caso di dubbio vale il testo originale.', 'Automatic translation from English: if in doubt, the original text prevails.', 'Traducción automática del inglés: en caso de duda vale el texto original.', 'Traduction automatique de l\'anglais : en cas de doute, le texte original fait foi.'],
    ['Leggi l\'originale', 'Read the original', 'Leer el original', 'Lire l\'original'],
    ['Leggi la traduzione', 'Read the translation', 'Leer la traducción', 'Lire la traduction'],
    ['{epoche} (secondo gli archivi degli studiosi)', '{epoche} (according to scholarly archives)', '{epoche} (según los archivos de los especialistas)', '{epoche} (selon les archives des spécialistes)'],
    ['Descrizione di Pleiades, scritta da: {autori}', 'Pleiades description, written by: {autori}', 'Descripción de Pleiades, escrita por: {autori}', 'Description de Pleiades, rédigée par : {autori}'],
    ['Testo originale in inglese: lo traduco…', 'Original text in English.', 'Texto original en inglés: lo traduzco…', 'Texte original en anglais : je le traduis…'],
    ['Testo originale in inglese.', 'Original text in English.', 'Texto original en inglés.', 'Texte original en anglais.'],
    ['Epoche in cui il luogo è documentato secondo Pleiades: {epoche}.', 'Periods in which the place is documented according to Pleiades: {epoche}.', 'Épocas en las que el lugar está documentado según Pleiades: {epoche}.', 'Époques où le lieu est documenté selon Pleiades : {epoche}.'],
    ['IV millennio a.C.', '4th millennium BC', 'IV milenio a. C.', 'IVe millénaire av. J.-C.'],
    ['III millennio a.C.', '3rd millennium BC', 'III milenio a. C.', 'IIIe millénaire av. J.-C.'],
    ['II millennio a.C.', '2nd millennium BC', 'II milenio a. C.', 'IIe millénaire av. J.-C.'],
    ['I millennio a.C.', '1st millennium BC', 'I milenio a. C.', 'Ier millénaire av. J.-C.'],
    ['età arcaica', 'Archaic period', 'época arcaica', 'époque archaïque'],
    ['età classica', 'Classical period', 'época clásica', 'époque classique'],
    ['età ellenistica', 'Hellenistic period', 'época helenística', 'époque hellénistique'],
    ['Antico Regno egizio', 'Egyptian Old Kingdom', 'Imperio Antiguo egipcio', 'Ancien Empire égyptien'],
    ['Medio Regno egizio', 'Egyptian Middle Kingdom', 'Imperio Medio egipcio', 'Moyen Empire égyptien'],
    ['Nuovo Regno egizio', 'Egyptian New Kingdom', 'Imperio Nuevo egipcio', 'Nouvel Empire égyptien'],
    ['impero persiano achemenide', 'Achaemenid Persian Empire', 'Imperio persa aqueménida', 'Empire perse achéménide'],
    ['impero neoassiro e neobabilonese', 'Neo-Assyrian and Neo-Babylonian empires', 'imperios neoasirio y neobabilónico', 'empires néo-assyrien et néo-babylonien'],
    ['età del ferro britannica', 'British Iron Age', 'Edad del Hierro británica', 'âge du fer britannique'],
    ['età del bronzo britannica', 'British Bronze Age', 'Edad del Bronce británica', 'âge du bronze britannique'],
    ['impero ottomano', 'Ottoman Empire', 'Imperio otomano', 'Empire ottoman'],
    ['califfato islamico', 'Islamic caliphate', 'califato islámico', 'califat islamique'],
    ['Il Geoportale italiano per l\'Archeologia ha qui la scheda «{nome}». Epoche riconosciute: {epoche}.', 'Italy\'s National Geoportal for Archaeology has a record here: “{nome}”. Periods identified (in Italian): {epoche}.', 'El Geoportal italiano de Arqueología tiene aquí la ficha «{nome}». Épocas reconocidas (en italiano): {epoche}.', 'Le Géoportail italien de l\'archéologie a ici la fiche « {nome} ». Époques reconnues (en italien) : {epoche}.'],
    ['Il Geoportale italiano per l\'Archeologia ha qui la scheda «{nome}».', 'Italy\'s National Geoportal for Archaeology has a record here: “{nome}”.', 'El Geoportal italiano de Arqueología tiene aquí la ficha «{nome}».', 'Le Géoportail italien de l\'archéologie a ici la fiche « {nome} ».'],
    ['Le fonti non concordano sulla datazione: Wikidata indica il {anno}, dopo la fine delle testimonianze registrate da Pleiades.', 'The sources disagree on the dating: Wikidata gives {anno}, after the end of the evidence recorded by Pleiades.', 'Las fuentes no coinciden en la datación: Wikidata indica {anno}, después del final de los testimonios registrados por Pleiades.', 'Les sources ne s\'accordent pas sur la datation : Wikidata indique {anno}, après la fin des témoignages enregistrés par Pleiades.'],
    ['Wikidata fa risalire il sito al {anno}: più indietro delle testimonianze registrate da Pleiades.', 'Wikidata dates the site to {anno}: earlier than the evidence recorded by Pleiades.', 'Wikidata remonta el sitio a {anno}: antes de los testimonios registrados por Pleiades.', 'Wikidata fait remonter le site à {anno} : plus tôt que les témoignages enregistrés par Pleiades.'],
    ['Dagli autori antichi', 'From the ancient authors', 'De los autores antiguos', 'Chez les auteurs antiques'],
    ['Pausania, «Descrizione della Grecia», {passo} (II secolo d.C.)', 'Pausanias, “Description of Greece”, {passo} (2nd century AD)', 'Pausanias, «Descripción de Grecia», {passo} (siglo II d. C.)', 'Pausanias, « Description de la Grèce », {passo} (IIe siècle apr. J.-C.)'],
    ['Traduzione dell\'Atlante dalla versione inglese di W.H.S. Jones (1918), controllata sul testo della biblioteca Perseus.', 'English translation by W.H.S. Jones (1918), checked against the text of the Perseus Digital Library.', 'Traducción del Atlas a partir de la versión inglesa de W.H.S. Jones (1918), comprobada con el texto de la biblioteca Perseus.', 'Traduction de l\'Atlas d\'après la version anglaise de W.H.S. Jones (1918), vérifiée sur le texte de la bibliothèque Perseus.'],
    ['Leggi il passo intero su Perseus', 'Read the whole passage on Perseus', 'Lee el pasaje completo en Perseus', 'Lire le passage entier sur Perseus'],
    ['Salvo le foto: {fatti} di {tutti}…', 'Saving photos: {fatti} of {tutti}…', 'Guardando fotos: {fatti} de {tutti}…', 'Enregistrement des photos : {fatti} sur {tutti}…'],
    ['Fatto: {n} schede e {foto} foto si possono vedere anche senza rete. Della mappa restano le zone che hai già guardato.', 'Done: {n} pages and {foto} photos are now available offline. The map keeps the areas you have already looked at.', 'Hecho: {n} fichas y {foto} fotos se pueden ver también sin conexión. Del mapa quedan las zonas que ya has mirado.', 'Terminé : {n} fiches et {foto} photos sont disponibles hors ligne. La carte garde les zones que vous avez déjà regardées.'],
    ['Secondo il Digital Atlas of the Roman Empire il luogo è documentato dal {da} fino a oggi (è il periodo delle testimonianze, non la data di fondazione).', 'According to the Digital Atlas of the Roman Empire the place is documented from {da} to the present day (the period of the evidence, not the foundation date).', 'Según el Digital Atlas of the Roman Empire el lugar está documentado desde {da} hasta hoy (es el periodo de los testimonios, no la fecha de fundación).', 'Selon le Digital Atlas of the Roman Empire, le lieu est documenté de {da} à aujourd\'hui (période des témoignages, non date de fondation).'],
    ['Secondo il Digital Atlas of the Roman Empire il luogo è documentato dal {da} al {a} (è il periodo delle testimonianze, non la data di fondazione).', 'According to the Digital Atlas of the Roman Empire the place is documented from {da} to {a} (the period of the evidence, not the foundation date).', 'Según el Digital Atlas of the Roman Empire el lugar está documentado desde {da} hasta {a} (es el periodo de los testimonios, no la fecha de fundación).', 'Selon le Digital Atlas of the Roman Empire, le lieu est documenté de {da} à {a} (période des témoignages, non date de fondation).'],
    ['Attenzione: {archivio} colloca questo luogo a {km} km dal punto segnato qui (per isole, regioni e grandi città può essere normale).', 'Note: {archivio} places this site {km} km from the point marked here (for islands, regions and large cities this can be normal).', 'Atención: {archivio} sitúa este lugar a {km} km del punto marcado aquí (en islas, regiones y grandes ciudades puede ser normal).', 'Attention : {archivio} situe ce lieu à {km} km du point marqué ici (pour les îles, régions et grandes villes, cela peut être normal).'],
    ['La posizione sulla mappa concorda con: {archivi}.', 'The position on the map agrees with: {archivi}.', 'La posición en el mapa coincide con: {archivi}.', 'La position sur la carte concorde avec : {archivi}.'],
    ['Patrimonio mondiale UNESCO dal {anno}. Criteri: {criteri}.', 'UNESCO World Heritage since {anno}. Criteria: {criteri}.', 'Patrimonio Mundial de la UNESCO desde {anno}. Criterios: {criteri}.', 'Patrimoine mondial de l\'UNESCO depuis {anno}. Critères : {criteri}.'],
    ['L\'UNESCO lo ha iscritto nella lista del patrimonio in pericolo.', 'UNESCO has placed it on the List of World Heritage in Danger.', 'La UNESCO lo ha inscrito en la Lista del Patrimonio en Peligro.', 'L\'UNESCO l\'a inscrit sur la Liste du patrimoine en péril.'],
    ['In Francia è monumento storico protetto dal {anno} (registro Mérimée).', 'In France it has been a protected historic monument since {anno} (Mérimée register).', 'En Francia es monumento histórico protegido desde {anno} (registro Mérimée).', 'En France, il est monument historique protégé depuis {anno} (base Mérimée).'],
    ['Datazione secondo il registro francese: «{testo}».', 'Dating according to the French register: “{testo}”.', 'Datación según el registro francés: «{testo}».', 'Datation selon la base française : « {testo} ».'],
    ['▶ Fai scorrere i secoli', '▶ Let the centuries roll', '▶ Deja correr los siglos', '▶ Faire défiler les siècles'],
    ['■ Ferma', '■ Stop', '■ Parar', '■ Arrêter'],
    ['Fa avanzare il tempo da solo: i siti compaiono sulla mappa nell\'ordine in cui sono nati', 'Moves time forward by itself: sites appear on the map in the order they came into being', 'Hace avanzar el tiempo solo: los sitios aparecen en el mapa en el orden en que nacieron', 'Fait avancer le temps tout seul : les sites apparaissent sur la carte dans l\'ordre où ils sont nés'],
    ['I miei luoghi', 'My places', 'Mis lugares', 'Mes lieux'],
    ['Apri la scheda di un sito e tocca «★ Preferito» o «✓ Ci sono stato»: restano salvati su questo apparecchio, senza iscrizione.', 'Open a site\'s page and tap “★ Favourite” or “✓ I\'ve been there”: they stay saved on this device, no sign-up needed.', 'Abre la ficha de un sitio y toca «★ Favorito» o «✓ He estado»: quedan guardados en este dispositivo, sin registro.', 'Ouvrez la fiche d\'un site et touchez « ★ Favori » ou « ✓ J\'y suis allé » : ils restent enregistrés sur cet appareil, sans inscription.'],
    ['Preferiti', 'Favourites', 'Favoritos', 'Favoris'],
    ['Preferito', 'Favourite', 'Favorito', 'Favori'],
    ['Ci sono stato', 'I\'ve been there', 'He estado', 'J\'y suis allé'],
    ['Solo i siti presenti negli archivi degli studiosi', 'Only sites found in scholars\' databases', 'Solo los sitios presentes en los archivos de los especialistas', 'Seulement les sites présents dans les bases des chercheurs'],
    ['Salva per l\'uso senza rete', 'Save for offline use', 'Guardar para usar sin conexión', 'Enregistrer pour l\'usage hors ligne'],
    ['Salva le schede del paese scelto, dei tuoi luoghi o della zona di mappa che vedi, per leggerle anche dove non c\'è rete', 'Saves the pages of the chosen country, of your places or of the map area you see, to read them even with no connection', 'Guarda las fichas del país elegido, de tus lugares o de la zona del mapa que ves, para leerlas también sin conexión', 'Enregistre les fiches du pays choisi, de vos lieux ou de la zone de carte visible, pour les lire même sans connexion'],
    ['Densità', 'Density', 'Densidad', 'Densité'],
    ['Colora la mappa dove i siti sono più fitti; avvicinando tornano i punti', 'Colours the map where sites are densest; zoom in and the dots come back', 'Colorea el mapa donde los sitios son más densos; al acercar vuelven los puntos', 'Colore la carte là où les sites sont les plus denses ; en zoomant, les points reviennent'],
    ['Cosa dicono gli studiosi', 'What scholars say', 'Qué dicen los especialistas', 'Ce que disent les chercheurs'],
    ['Questo sito non compare negli archivi degli studiosi che l\'Atlante consulta: le notizie di questa scheda vengono solo da Wikipedia e Wikidata.', 'This site does not appear in the scholars\' databases the Atlas consults: the information on this page comes only from Wikipedia and Wikidata.', 'Este sitio no aparece en los archivos de especialistas que consulta el Atlas: los datos de esta ficha proceden solo de Wikipedia y Wikidata.', 'Ce site ne figure pas dans les bases de chercheurs que l\'Atlas consulte : les informations de cette fiche viennent seulement de Wikipédia et Wikidata.'],
    ['Secondo Pleiades, l\'archivio universitario dei luoghi antichi, il luogo è documentato dal {da} fino a oggi (è il periodo delle testimonianze, non la data di fondazione).', 'According to Pleiades, the university gazetteer of ancient places, the place is documented from {da} to the present day (the period of the evidence, not the foundation date).', 'Según Pleiades, el archivo universitario de los lugares antiguos, el lugar está documentado desde {da} hasta hoy (es el periodo de los testimonios, no la fecha de fundación).', 'Selon Pleiades, le répertoire universitaire des lieux antiques, le lieu est documenté de {da} à aujourd\'hui (période des témoignages, non date de fondation).'],
    ['Secondo Pleiades, l\'archivio universitario dei luoghi antichi, il luogo è documentato dal {da} al {a} (è il periodo delle testimonianze, non la data di fondazione).', 'According to Pleiades, the university gazetteer of ancient places, the place is documented from {da} to {a} (the period of the evidence, not the foundation date).', 'Según Pleiades, el archivo universitario de los lugares antiguos, el lugar está documentado desde {da} hasta {a} (es el periodo de los testimonios, no la fecha de fundación).', 'Selon Pleiades, le répertoire universitaire des lieux antiques, le lieu est documenté de {da} à {a} (période des témoignages, non date de fondation).'],
    ['Le fonti non concordano sulla datazione: Wikidata indica il {anno}, fuori dal periodo dato da Pleiades.', 'The sources disagree on the dating: Wikidata gives {anno}, outside the period given by Pleiades.', 'Las fuentes no coinciden en la datación: Wikidata indica {anno}, fuera del periodo que da Pleiades.', 'Les sources ne s\'accordent pas sur la datation : Wikidata indique {anno}, hors de la période donnée par Pleiades.'],
    ['La datazione di Wikidata ({anno}) rientra nel periodo indicato da Pleiades.', 'Wikidata\'s dating ({anno}) falls within the period given by Pleiades.', 'La datación de Wikidata ({anno}) entra en el periodo indicado por Pleiades.', 'La datation de Wikidata ({anno}) entre dans la période indiquée par Pleiades.'],
    ['Attenzione: Pleiades colloca questo luogo a {km} km dal punto segnato qui (per isole, regioni e grandi città può essere normale).', 'Note: Pleiades places this site {km} km from the point marked here (for islands, regions and large cities this can be normal).', 'Atención: Pleiades sitúa este lugar a {km} km del punto marcado aquí (en islas, regiones y grandes ciudades puede ser normal).', 'Attention : Pleiades situe ce lieu à {km} km du point marqué ici (pour les îles, régions et grandes villes, cela peut être normal).'],
    ['La posizione sulla mappa concorda con quella di Pleiades.', 'The position on the map agrees with Pleiades.', 'La posición en el mapa coincide con la de Pleiades.', 'La position sur la carte concorde avec celle de Pleiades.'],
    ['Leggi cosa ne scrissero gli autori antichi (ToposText)', 'Read what ancient authors wrote about it (ToposText)', 'Lee lo que escribieron los autores antiguos (ToposText)', 'Lire ce qu\'en ont écrit les auteurs antiques (ToposText)'],
    ['Archivi degli studiosi', 'Scholars\' databases', 'Archivos de especialistas', 'Bases des chercheurs'],
    ['Registri ufficiali', 'Official registers', 'Registros oficiales', 'Registres officiels'],
    ['Enciclopedie', 'Encyclopaedias', 'Enciclopedias', 'Encyclopédies'],
    ['Si aprono in una nuova scheda, nella lingua dell\'archivio. Dove le fonti non concordano, l\'Atlante lo segnala invece di scegliere.', 'They open in a new tab, in the database\'s own language. Where sources disagree, the Atlas says so instead of choosing.', 'Se abren en una pestaña nueva, en el idioma del archivo. Donde las fuentes no coinciden, el Atlas lo señala en lugar de elegir.', 'Elles s\'ouvrent dans un nouvel onglet, dans la langue de la base. Là où les sources divergent, l\'Atlas le signale au lieu de choisir.'],
    ['Apre le indicazioni stradali nell\'app delle mappe: {indirizzo}', 'Opens directions in the maps app: {indirizzo}', 'Abre las indicaciones en la aplicación de mapas: {indirizzo}', 'Ouvre l\'itinéraire dans l\'application de cartes : {indirizzo}'],
    ['Portami lì', 'Take me there', 'Llévame allí', 'Emmène-moi là'],
    ['Scegli prima un paese, oppure avvicina la mappa alla zona che ti interessa.', 'First choose a country, or zoom the map to the area you care about.', 'Elige primero un país, o acerca el mapa a la zona que te interesa.', 'Choisissez d\'abord un pays, ou rapprochez la carte de la zone qui vous intéresse.'],
    ['Qui non ci sono schede da salvare.', 'There are no pages to save here.', 'Aquí no hay fichas que guardar.', 'Il n\'y a pas de fiches à enregistrer ici.'],
    ['Sono troppi siti per salvarli tutti insieme: scegli un paese, oppure avvicina la mappa.', 'Too many sites to save at once: choose a country, or zoom in on the map.', 'Son demasiados sitios para guardarlos a la vez: elige un país o acerca el mapa.', 'Trop de sites à enregistrer d\'un coup : choisissez un pays ou rapprochez la carte.'],
    ['Salvo le schede: {fatti} di {tutti}…', 'Saving pages: {fatti} of {tutti}…', 'Guardando fichas: {fatti} de {tutti}…', 'Enregistrement des fiches : {fatti} sur {tutti}…'],
    ['Non sono riuscito a salvare tutto: controlla la rete e riprova.', 'I couldn\'t save everything: check the connection and try again.', 'No he podido guardarlo todo: revisa la conexión y vuelve a intentarlo.', 'Je n\'ai pas pu tout enregistrer : vérifiez la connexion et réessayez.'],
    ['Fatto: {n} schede si possono leggere anche senza rete. Senza rete restano fuori le foto e lo sfondo della mappa.', 'Done: {n} pages can now be read offline. Photos and the map background are not available offline.', 'Hecho: {n} fichas se pueden leer también sin conexión. Sin conexión no están las fotos ni el fondo del mapa.', 'Terminé : {n} fiches peuvent être lues hors ligne. Hors ligne, les photos et le fond de carte ne sont pas disponibles.'],
    ['Atlante Archeologico', 'Archaeological Atlas', 'Atlas Arqueológico', 'Atlas archéologique'],
    ['I siti archeologici del mondo, dalla preistoria a oggi', 'The world\'s archaeological sites, from prehistory to today', 'Los sitios arqueológicos del mundo, de la prehistoria a hoy', 'Les sites archéologiques du monde, de la préhistoire à aujourd\'hui'],
    ['Cerca un sito, un paese o una civiltà', 'Search for a site, a country or a civilisation', 'Busca un sitio, un país o una civilización', 'Chercher un site, un pays ou une civilisation'],
    ['Cerca sito, paese, tipo…', 'Search site, country, type…', 'Busca sitio, país, tipo…', 'Chercher site, pays, type…'],
    ['Lingua', 'Language', 'Idioma', 'Langue'],
    ['Lingua dell\'app', 'App language', 'Idioma de la aplicación', 'Langue de l\'application'],
    ['Paese', 'Country', 'País', 'Pays'],
    ['Tutti i tipi', 'All types', 'Todos los tipos', 'Tous les types'],
    ['Tipo di luogo', 'Kind of place', 'Tipo de lugar', 'Type de lieu'],
    ['Coordinate', 'Coordinates', 'Coordenadas', 'Coordonnées'],
    ['Relitti e navi antiche', 'Wrecks and ancient ships', 'Pecios y naves antiguas', 'Épaves et navires anciens'],
    ['Megaliti e pietre erette', 'Megaliths and standing stones', 'Megalitos y piedras erguidas', 'Mégalithes et pierres dressées'],
    ['Grotte e arte rupestre', 'Caves and rock art', 'Cuevas y arte rupestre', 'Grottes et art rupestre'],
    ['Tombe e necropoli', 'Tombs and necropolises', 'Tumbas y necrópolis', 'Tombes et nécropoles'],
    ['Templi, santuari e chiese', 'Temples, sanctuaries and churches', 'Templos, santuarios e iglesias', 'Temples, sanctuaires et églises'],
    ['Castelli e fortificazioni', 'Castles and fortifications', 'Castillos y fortificaciones', 'Châteaux et fortifications'],
    ['Teatri, terme e opere pubbliche', 'Theatres, baths and public works', 'Teatros, termas y obras públicas', 'Théâtres, thermes et ouvrages publics'],
    ['Ville, palazzi e case', 'Villas, palaces and houses', 'Villas, palacios y casas', 'Villas, palais et maisons'],
    ['Città e villaggi antichi', 'Ancient cities and villages', 'Ciudades y aldeas antiguas', 'Villes et villages anciens'],
    ['Cave, miniere e officine', 'Quarries, mines and workshops', 'Canteras, minas y talleres', 'Carrières, mines et ateliers'],
    ['Musei e parchi archeologici', 'Museums and archaeological parks', 'Museos y parques arqueológicos', 'Musées et parcs archéologiques'],
    ['Altri siti archeologici', 'Other archaeological sites', 'Otros sitios arqueológicos', 'Autres sites archéologiques'],
    ['Cerca un sito o una città', 'Search for a site or a city', 'Busca un sitio o una ciudad', 'Chercher un site ou une ville'],
    ['Cerca un sito o una città…', 'Search for a site or a city…', 'Busca un sitio o una ciudad…', 'Chercher un site ou une ville…'],
    ['Cerca «{nome}» fra città e paesi del mondo', 'Search “{nome}” among the cities and towns of the world', 'Busca «{nome}» entre ciudades y pueblos del mundo', 'Chercher « {nome} » parmi les villes et villages du monde'],
    ['Più luoghi con questo nome: scegli quello giusto', 'Several places share this name: choose the right one', 'Varios lugares con este nombre: elige el correcto', 'Plusieurs lieux portent ce nom : choisissez le bon'],
    ['Siti intorno a {luogo}, dal più vicino.', 'Sites around {luogo}, nearest first.', 'Sitios alrededor de {luogo}, del más cercano.', 'Sites autour de {luogo}, du plus proche.'],
    ['♪ Musica', '♪ Music', '♪ Música', '♪ Musique'],
    ['Accende o spegne la musica di sottofondo: flauto, arpa, archi e lira antica', 'Turns the background music on or off: flute, harp, strings and ancient lyre', 'Enciende o apaga la música de fondo: flauta, arpa, cuerdas y lira antigua', 'Allume ou éteint la musique de fond : flûte, harpe, cordes et lyre antique'],
    ['Tutti i paesi', 'All countries', 'Todos los países', 'Tous les pays'],
    ['Confronti e numeri', 'Compare and statistics', 'Comparar y estadísticas', 'Comparer et statistiques'],
    ['Sito a caso', 'Random site', 'Sitio al azar', 'Site au hasard'],
    ['Apre la scheda di un sito scelto a caso fra quelli che stai vedendo', 'Opens the page of a site picked at random among those you are viewing', 'Abre la ficha de un sitio elegido al azar entre los que estás viendo', 'Ouvre la fiche d\'un site choisi au hasard parmi ceux affichés'],
    ['Togli tutti i filtri', 'Clear all filters', 'Quitar todos los filtros', 'Effacer tous les filtres'],
    ['Epoche', 'Periods', 'Épocas', 'Époques'],
    ['Viaggio nel tempo', 'Time travel', 'Viaje en el tiempo', 'Voyage dans le temps'],
    ['Mostra ciò che esisteva già nel:', 'Show what already existed by:', 'Muestra lo que ya existía en:', 'Afficher ce qui existait déjà en :'],
    ['oggi', 'today', 'hoy', 'aujourd\'hui'],
    ['3 milioni di anni fa', '3 million years ago', 'hace 3 millones de años', 'il y a 3 millions d\'années'],
    ['Anno fino al quale mostrare i siti', 'Year up to which sites are shown', 'Año hasta el que se muestran los sitios', 'Année jusqu\'à laquelle afficher les sites'],
    ['Altre scelte: quali siti mostrare', 'More options: which sites to show', 'Más opciones: qué sitios mostrar', 'Plus d\'options : quels sites afficher'],
    ['Solo le schede scritte per l\'Atlante', 'Only the pages written for the Atlas', 'Solo las fichas escritas para el Atlas', 'Seulement les fiches écrites pour l\'Atlas'],
    ['Solo le schede con testo in italiano', 'Only pages with text in Italian', 'Solo las fichas con texto en italiano', 'Seulement les fiches avec texte en italien'],
    ['Elenca solo i siti nella parte di mappa che vedo', 'List only the sites in the part of the map I can see', 'Lista solo los sitios de la parte del mapa que veo', 'Lister seulement les sites de la partie de carte visible'],
    ['Avvicinando, mostra anche i siti minori della zona', 'When zoomed in, also show the minor sites nearby', 'Al acercar, muestra también los sitios menores de la zona', 'En zoomant, afficher aussi les sites mineurs des environs'],
    ['Punti grandi con alone: schede scritte per l\'Atlante. Punti piccoli: schede tratte da Wikipedia. Punti grigi: siti minori. Da lontano la mappa mostra i siti più noti: avvicinando compaiono tutti.',
      'Large dots with a halo: pages written for the Atlas. Small dots: pages taken from Wikipedia. Grey dots: minor sites. From far away the map shows the best-known sites: zoom in and they all appear.',
      'Puntos grandes con halo: fichas escritas para el Atlas. Puntos pequeños: fichas tomadas de Wikipedia. Puntos grises: sitios menores. De lejos el mapa muestra los sitios más conocidos: al acercar aparecen todos.',
      'Grands points avec halo : fiches écrites pour l\'Atlas. Petits points : fiches tirées de Wikipédia. Points gris : sites mineurs. De loin, la carte montre les sites les plus connus : en zoomant, tous apparaissent.'],
    ['siti con scheda', 'sites with a page', 'sitios con ficha', 'sites avec fiche'],
    ['siti in questa parte di mappa', 'sites in this part of the map', 'sitios en esta parte del mapa', 'sites dans cette partie de la carte'],
    ['☰ Filtri', '☰ Filters', '☰ Filtros', '☰ Filtres'],
    ['Mappa ▾', 'Map ▾', 'Mapa ▾', 'Carte ▾'],
    /* reperti trovati nel sito e museo dove sono oggi (Wikidata) */
    ['Reperti trovati qui', 'Finds from this site', 'Hallazgos de este sitio', 'Objets trouvés ici'],
    ['Reperto trovato qui', 'Find from this site', 'Hallazgo de este sitio', 'Objet trouvé ici'],
    ['Oggetti trovati in questo sito e museo o collezione che li conserva oggi.', 'Objects found at this site and the museum or collection that holds them today.',
      'Objetos hallados en este sitio y museo o colección que los conserva hoy.', 'Objets trouvés sur ce site et musée ou collection qui les conserve aujourd\'hui.'],
    ['Mostra tutti ({n})', 'Show all ({n})', 'Mostrar todos ({n})', 'Tout afficher ({n})'],
    ['{n} esemplari', '{n} pieces', '{n} piezas', '{n} exemplaires'],
    ['Modelli 3D', '3D models', 'Modelos 3D', 'Modèles 3D'],
    ['Modello 3D', '3D model', 'Modelo 3D', 'Modèle 3D'],
    ['Tocca un\'anteprima per girare il modello con il dito o con il mouse: si carica da Sketchfab solo in quel momento.',
      'Tap a preview to turn the model with your finger or mouse: it loads from Sketchfab only at that moment.',
      'Toca una vista previa para girar el modelo con el dedo o el ratón: se carga desde Sketchfab solo en ese momento.',
      'Touchez un aperçu pour faire tourner le modèle avec le doigt ou la souris : il se charge depuis Sketchfab seulement à ce moment-là.'],
    ['Guarda in 3D', 'View in 3D', 'Ver en 3D', 'Voir en 3D'],
    ['Apri su Sketchfab', 'Open on Sketchfab', 'Abrir en Sketchfab', 'Ouvrir sur Sketchfab'],
    ['Apri su Wikimedia Commons', 'Open on Wikimedia Commons', 'Abrir en Wikimedia Commons', 'Ouvrir sur Wikimedia Commons'],
    ['di {autore}', 'by {autore}', 'de {autore}', 'par {autore}'],
    ['Chiudi il modello', 'Close the model', 'Cerrar el modelo', 'Fermer le modèle'],
    ['Ci sono {n} modelli 3D di questo sito: qui ne vedi {m}.', 'There are {n} 3D models of this site: {m} are shown here.',
      'Hay {n} modelos 3D de este sitio: aquí ves {m}.', 'Il existe {n} modèles 3D de ce site : {m} sont affichés ici.'],
    ['Fonte: Wikidata (CC0); modelli da Sketchfab e Wikimedia Commons, con autore e licenza.',
      'Source: Wikidata (CC0); models from Sketchfab and Wikimedia Commons, with author and licence.',
      'Fuente: Wikidata (CC0); modelos de Sketchfab y Wikimedia Commons, con autor y licencia.',
      'Source : Wikidata (CC0) ; modèles de Sketchfab et Wikimedia Commons, avec auteur et licence.'],
    ['Wikidata conosce {n} reperti di questo sito: qui ci sono i {m} più documentati.', 'Wikidata lists {n} finds from this site: here are the {m} best documented.',
      'Wikidata registra {n} hallazgos de este sitio: aquí están los {m} mejor documentados.', 'Wikidata recense {n} objets de ce site : voici les {m} mieux documentés.'],
    ['Fonte: Wikidata (CC0); foto da Wikimedia Commons.', 'Source: Wikidata (CC0); photos from Wikimedia Commons.', 'Fuente: Wikidata (CC0); fotos de Wikimedia Commons.',
      'Source : Wikidata (CC0) ; photos de Wikimedia Commons.'],
    ['Foto su Wikimedia Commons, con autore e licenza', 'Photo on Wikimedia Commons, with author and licence', 'Foto en Wikimedia Commons, con autor y licencia',
      'Photo sur Wikimedia Commons, avec auteur et licence'],
    ['Leggi su Wikipedia', 'Read on Wikipedia', 'Leer en Wikipedia', 'Lire sur Wikipédia'],
    ['Scheda su Wikidata', 'Record on Wikidata', 'Ficha en Wikidata', 'Fiche sur Wikidata'],
    /* strade romane (Itiner-e) */
    ['Strade romane', 'Roman roads', 'Calzadas romanas', 'Voies romaines'],
    ['Le strade dell\'Impero romano (circa 300 a.C. – 300 d.C.) secondo Itiner-e: tocca una strada per saperne di più',
      'The roads of the Roman Empire (about 300 BC – AD 300) according to Itiner-e: tap a road to learn more',
      'Las calzadas del Imperio romano (hacia 300 a. C. – 300 d. C.) según Itiner-e: toca una calzada para saber más',
      'Les voies de l\'Empire romain (vers 300 av. J.-C. – 300 apr. J.-C.) selon Itiner-e : touchez une voie pour en savoir plus'],
    ['Strada romana', 'Roman road', 'Calzada romana', 'Voie romaine'],
    ['Strada principale', 'Main road', 'Calzada principal', 'Voie principale'],
    ['Strada secondaria', 'Secondary road', 'Calzada secundaria', 'Voie secondaire'],
    ['Tracciato certo', 'Route certain', 'Trazado seguro', 'Tracé certain'],
    ['Tracciato ricostruito dagli studiosi', 'Route reconstructed by scholars', 'Trazado reconstruido por los especialistas', 'Tracé reconstitué par les spécialistes'],
    ['Tracciato ipotetico', 'Hypothetical route', 'Trazado hipotético', 'Tracé hypothétique'],
    ['Nomi e fonti: {elenco}', 'Names and sources: {elenco}', 'Nombres y fuentes: {elenco}', 'Noms et sources : {elenco}'],
    ['Fonte: Itiner-e (CC BY 4.0)', 'Source: Itiner-e (CC BY 4.0)', 'Fuente: Itiner-e (CC BY 4.0)', 'Source : Itiner-e (CC BY 4.0)'],
    ['Non riesco a scaricare le strade romane: controlla la rete e riprova.', 'I can\'t download the Roman roads: check the connection and try again.',
      'No consigo descargar las calzadas romanas: comprueba la conexión y vuelve a intentarlo.', 'Impossible de télécharger les voies romaines : vérifiez la connexion et réessayez.'],
    ['Mostra o nasconde i comandi della mappa', 'Show or hide the map controls', 'Muestra u oculta los controles del mapa', 'Affiche ou masque les commandes de la carte'],
    ['Apri o chiudi ricerca e filtri', 'Open or close search and filters', 'Abrir o cerrar búsqueda y filtros', 'Ouvrir ou fermer la recherche et les filtres'],
    ['Ricerca e filtri', 'Search and filters', 'Búsqueda y filtros', 'Recherche et filtres'],
    ['Quali siti mostrare', 'Which sites to show', 'Qué sitios mostrar', 'Quels sites afficher'],
    ['Elenco dei siti', 'List of sites', 'Lista de sitios', 'Liste des sites'],
    ['Forma della mappa', 'Map view', 'Vista del mapa', 'Vue de la carte'],
    ['Aspetto della mappa', 'Map style', 'Aspecto del mapa', 'Aspect de la carte'],
    ['Globo 3D', '3D globe', 'Globo 3D', 'Globe 3D'],
    ['Mappa piana', 'Flat map', 'Mapa plano', 'Planisphère'],
    ['Satellite', 'Satellite', 'Satélite', 'Satellite'],
    ['Carta', 'Street map', 'Callejero', 'Plan'],
    ['Rilievi 3D', '3D relief', 'Relieve 3D', 'Relief 3D'],
    ['Trascina per girare · rotella o due dita per avvicinare · tocca un punto per la scheda', 'Drag to spin · wheel or two fingers to zoom · tap a dot for its page', 'Arrastra para girar · rueda o dos dedos para acercar · toca un punto para la ficha', 'Glissez pour tourner · molette ou deux doigts pour zoomer · touchez un point pour la fiche'],
    ['Montagne e valli in rilievo: si notano inclinando la mappa', 'Mountains and valleys in relief: tilt the map to see them', 'Montañas y valles en relieve: inclina el mapa para verlos', 'Montagnes et vallées en relief : inclinez la carte pour les voir'],
    ['Mappa del mondo con i siti archeologici', 'World map of archaeological sites', 'Mapa del mundo con los sitios arqueológicos', 'Carte du monde des sites archéologiques'],
    ['Fotografie dei siti più noti', 'Photographs of the best-known sites', 'Fotografías de los sitios más conocidos', 'Photographies des sites les plus connus'],
    ['Nascondi', 'Hide', 'Ocultar', 'Masquer'],
    ['Mostra le foto', 'Show photos', 'Mostrar las fotos', 'Afficher les photos'],
    ['Chiudi la scheda', 'Close the page', 'Cerrar la ficha', 'Fermer la fiche'],
    ['Nel confronto: {n} di 3 siti.', 'In the comparison: {n} of 3 sites.', 'En la comparación: {n} de 3 sitios.', 'Dans la comparaison : {n} sites sur 3.'],
    ['Vedi il confronto', 'See the comparison', 'Ver la comparación', 'Voir la comparaison'],
    ['Chiudi ricerca e filtri', 'Close search and filters', 'Cerrar búsqueda y filtros', 'Fermer la recherche et les filtres'],
    ['Chiudi confronti e numeri', 'Close compare and statistics', 'Cerrar comparar y estadísticas', 'Fermer comparer et statistiques'],
    ['Questo dispositivo non riesce a disegnare la mappa 3D. L\'elenco e le schede funzionano lo stesso.', 'This device cannot draw the 3D map. The list and the pages still work.', 'Este dispositivo no consigue dibujar el mapa 3D. La lista y las fichas funcionan igualmente.', 'Cet appareil ne parvient pas à dessiner la carte 3D. La liste et les fiches fonctionnent quand même.'],
    ['Clicca per aprire la scheda', 'Click to open the page', 'Haz clic para abrir la ficha', 'Cliquer pour ouvrir la fiche'],

    ['Preistoria', 'Prehistory', 'Prehistoria', 'Préhistoire'],
    ['Prime civiltà', 'Early civilisations', 'Primeras civilizaciones', 'Premières civilisations'],
    ['Età classica', 'Classical antiquity', 'Antigüedad clásica', 'Antiquité classique'],
    ['Medioevo', 'Middle Ages', 'Edad Media', 'Moyen Âge'],
    ['Età moderna e oggi', 'Modern era to today', 'Edad moderna y actualidad', 'Époque moderne et contemporaine'],
    ['Epoca non indicata', 'Period not recorded', 'Época no registrada', 'Époque non renseignée'],
    ['prima del 3000 a.C.', 'before 3000 BC', 'antes del 3000 a. C.', 'avant 3000 av. J.-C.'],
    ['3000 – 800 a.C.', '3000 – 800 BC', '3000 – 800 a. C.', '3000 – 800 av. J.-C.'],
    ['800 a.C. – 476 d.C.', '800 BC – AD 476', '800 a. C. – 476 d. C.', '800 av. J.-C. – 476 apr. J.-C.'],
    ['dal 1492 a oggi', 'from 1492 to today', 'desde 1492 hasta hoy', 'de 1492 à aujourd\'hui'],
    ['data non registrata negli archivi', 'date not recorded in the archives', 'fecha no registrada en los archivos', 'date non renseignée dans les archives'],
    ['prima del 1700', 'before 1700', 'antes de 1700', 'avant 1700'],
    ['dal 2000 a oggi', 'from 2000 to today', 'desde 2000 hasta hoy', 'de 2000 à aujourd\'hui'],
    ['stima', 'estimate', 'estimación', 'estimation'],
    ['epoca stimata dalla descrizione', 'period estimated from the description', 'época estimada a partir de la descripción', 'époque estimée d\'après la description'],
    ['periodo registrato negli archivi', 'period recorded in the archives', 'periodo registrado en los archivos', 'période enregistrée dans les archives'],
    ['anno indicativo del naufragio o della costruzione', 'approximate year of the wreck or of construction', 'año aproximado del naufragio o de la construcción', 'année approximative du naufrage ou de la construction'],

    ['Nessun sito con scheda in questa parte di mappa: sposta o allontana la mappa.', 'No sites with a page in this part of the map: move the map or zoom out.', 'Ningún sitio con ficha en esta parte del mapa: mueve o aleja el mapa.', 'Aucun site avec fiche dans cette partie de la carte : déplacez la carte ou dézoomez.'],
    ['Nessun sito con questi filtri. Prova con meno parole, o premi «Togli tutti i filtri».', 'No sites match these filters. Try fewer words, or press “Clear all filters”.', 'Ningún sitio coincide con estos filtros. Prueba con menos palabras o pulsa «Quitar todos los filtros».', 'Aucun site ne correspond à ces filtres. Essayez avec moins de mots ou appuyez sur « Effacer tous les filtres ».'],
    ['Testo della scheda in {lingua}', 'Page text in {lingua}', 'Texto de la ficha en {lingua}', 'Texte de la fiche en {lingua}'],
    ['Mostrati i {n} più noti: per trovare gli altri usa la ricerca, il paese o la mappa.', 'Showing the {n} best known: to find the others use the search, the country or the map.', 'Se muestran los {n} más conocidos: para encontrar los demás usa la búsqueda, el país o el mapa.', 'Les {n} plus connus sont affichés : pour trouver les autres, utilisez la recherche, le pays ou la carte.'],
    ['Carico la scheda…', 'Loading the page…', 'Cargando la ficha…', 'Chargement de la fiche…'],
    ['Non riesco a leggere la scheda di questo sito.', 'This site\'s page could not be loaded.', 'No se ha podido cargar la ficha de este sitio.', 'Impossible de charger la fiche de ce site.'],
    ['Non riesco a leggere l\'elenco dei siti.', 'The list of sites could not be loaded.', 'No se ha podido cargar la lista de sitios.', 'Impossible de charger la liste des sites.'],

    ['Stai leggendo il testo originale, in {lingua}.', 'You are reading the original text, in {lingua}.', 'Estás leyendo el texto original, en {lingua}.', 'Vous lisez le texte original, en {lingua}.'],
    ['Traduzione automatica in {a} (dal testo in {da}, con il traduttore aperto di Wikimedia): può contenere errori, soprattutto nei nomi.', 'Machine translation into {a} (from the text in {da}, with Wikimedia\'s open translator): it may contain mistakes, especially in names.', 'Traducción automática al {a} (del texto en {da}, con el traductor abierto de Wikimedia): puede contener errores, sobre todo en los nombres.', 'Traduction automatique en {a} (du texte en {da}, avec le traducteur ouvert de Wikimedia) : elle peut contenir des erreurs, surtout dans les noms.'],
    ['Traduco in {a}… (parte {i} di {n})', 'Translating into {a}… (part {i} of {n})', 'Traduciendo al {a}… (parte {i} de {n})', 'Traduction en {a}… (partie {i} sur {n})'],
    ['Il traduttore si è fermato a metà: il resto è nella lingua originale ({lingua}). Riprova fra poco premendo di nuovo la lingua.', 'The translator stopped halfway: the rest is in the original language ({lingua}). Try again shortly by pressing the language again.', 'El traductor se ha parado a medias: el resto está en el idioma original ({lingua}). Vuelve a intentarlo dentro de poco pulsando otra vez el idioma.', 'Le traducteur s\'est arrêté en chemin : le reste est dans la langue originale ({lingua}). Réessayez bientôt en appuyant de nouveau sur la langue.'],
    ['Il traduttore non risponde in questo momento: qui sotto c\'è il testo originale ({lingua}). Riprova fra poco premendo di nuovo la lingua.', 'The translator is not answering right now: below is the original text ({lingua}). Try again shortly by pressing the language again.', 'El traductor no responde en este momento: abajo está el texto original ({lingua}). Vuelve a intentarlo dentro de poco pulsando otra vez el idioma.', 'Le traducteur ne répond pas pour le moment : ci-dessous, le texte original ({lingua}). Réessayez bientôt en appuyant de nouveau sur la langue.'],
    ['Leggi in:', 'Read in:', 'Leer en:', 'Lire en :'],
    ['Lingua in cui leggere la scheda', 'Language to read the page in', 'Idioma en el que leer la ficha', 'Langue de lecture de la fiche'],
    ['Originale ({lingua})', 'Original ({lingua})', 'Original ({lingua})', 'Original ({lingua})'],
    ['Oppure', 'Or', 'O bien', 'Ou bien'],
    ['apri la pagina intera tradotta da Google', 'open the full page translated by Google', 'abre la página completa traducida por Google', 'ouvrir la page complète traduite par Google'],
    ['un\'altra lingua ({codice})', 'another language ({codice})', 'otro idioma ({codice})', 'une autre langue ({codice})'],

    ['Patrimonio UNESCO', 'UNESCO World Heritage', 'Patrimonio de la UNESCO', 'Patrimoine de l\'UNESCO'],
    ['Datazione', 'Date', 'Datación', 'Datation'],
    ['Civiltà', 'Civilisation', 'Civilización', 'Civilisation'],
    ['Scoperto da', 'Discovered by', 'Descubierto por', 'Découvert par'],
    ['Anno della scoperta', 'Year of discovery', 'Año del descubrimiento', 'Année de la découverte'],
    ['Traduzione:', 'Translation:', 'Traducción:', 'Traduction :'],
    ['Traduzione automatica del nome «{nome}»', 'Machine translation of the name “{nome}”', 'Traducción automática del nombre «{nome}»', 'Traduction automatique du nom « {nome} »'],
    ['In lettere latine:', 'In Latin script:', 'En alfabeto latino:', 'En alphabet latin :'],
    ['In breve', 'In brief', 'En resumen', 'En bref'],
    ['Storia del sito', 'History of the site', 'Historia del sitio', 'Histoire du site'],
    ['La scoperta e gli scavi', 'Discovery and excavations', 'Descubrimiento y excavaciones', 'Découverte et fouilles'],
    ['Reperti e monumenti', 'Finds and monuments', 'Hallazgos y monumentos', 'Vestiges et monuments'],
    ['La scoperta', 'The discovery', 'El descubrimiento', 'La découverte'],
    ['Reperti e cose da vedere', 'Finds and things to see', 'Hallazgos y qué ver', 'Vestiges et choses à voir'],
    ['Siti vicini', 'Nearby sites', 'Sitios cercanos', 'Sites à proximité'],
    ['Vola sul sito in 3D', 'Fly over the site in 3D', 'Vuela sobre el sitio en 3D', 'Survoler le site en 3D'],
    ['Aggiungi al confronto', 'Add to comparison', 'Añadir a la comparación', 'Ajouter à la comparaison'],
    ['Togli dal confronto', 'Remove from comparison', 'Quitar de la comparación', 'Retirer de la comparaison'],
    ['meno di 1', 'less than 1', 'menos de 1', 'moins de 1'],
    ['Scheda scritta per l\'Atlante.', 'Page written for the Atlas.', 'Ficha escrita para el Atlas.', 'Fiche écrite pour l\'Atlas.'],
    ['Testo tratto da Wikipedia in {lingua} (licenza CC BY-SA), dati da Wikidata.', 'Text taken from Wikipedia in {lingua} (CC BY-SA licence), data from Wikidata.', 'Texto tomado de Wikipedia en {lingua} (licencia CC BY-SA), datos de Wikidata.', 'Texte tiré de Wikipédia en {lingua} (licence CC BY-SA), données de Wikidata.'],
    ['Leggi tutto su Wikipedia', 'Read the full article on Wikipedia', 'Leer el artículo completo en Wikipedia', 'Lire l\'article complet sur Wikipédia'],
    ['Altre fotografie di {nome}', 'More photographs of {nome}', 'Más fotografías de {nome}', 'Autres photographies de {nome}'],
    ['Fotografia {i} di {n}', 'Photograph {i} of {n}', 'Fotografía {i} de {n}', 'Photographie {i} sur {n}'],
    ['Solo i siti Patrimonio UNESCO', 'Only UNESCO World Heritage sites', 'Solo los sitios Patrimonio de la UNESCO', 'Seulement les sites du patrimoine de l\'UNESCO'],
    ['Bordo dorato: Patrimonio UNESCO. Punti più grandi: i siti più conosciuti.', 'Golden edge: UNESCO World Heritage. Larger dots: the best-known sites.', 'Borde dorado: Patrimonio de la UNESCO. Puntos más grandes: los sitios más conocidos.', 'Bord doré : patrimoine de l\'UNESCO. Points plus grands : les sites les plus connus.'],
    ['Fra i più conosciuti al mondo', 'Among the best known in the world', 'Entre los más conocidos del mundo', 'Parmi les plus connus au monde'],
    ['Ha una pagina di Wikipedia in {n} lingue', 'It has a Wikipedia page in {n} languages', 'Tiene página de Wikipedia en {n} idiomas', 'Possède une page Wikipédia en {n} langues'],
    ['Pagina UNESCO', 'UNESCO page', 'Página UNESCO', 'Page UNESCO'],
    ['Come arrivare', 'Get directions', 'Cómo llegar', 'Itinéraire'],
    ['Categorie', 'Categories', 'Categorías', 'Catégories'],
    ['Siti archeologici', 'Archaeological sites', 'Sitios arqueológicos', 'Sites archéologiques'],
    ['Templi e luoghi sacri', 'Temples and sacred places', 'Templos y lugares sagrados', 'Temples et lieux sacrés'],
    ['Castelli e fortezze', 'Castles and fortresses', 'Castillos y fortalezas', 'Châteaux et forteresses'],
    ['Altri luoghi UNESCO', 'Other UNESCO places', 'Otros lugares UNESCO', 'Autres lieux UNESCO'],
    ['L\'archeologia del mondo: siti, scavi e monumenti antichi', 'The archaeology of the world: sites, excavations and ancient monuments', 'La arqueología del mundo: yacimientos, excavaciones y monumentos antiguos', 'L\'archéologie du monde : sites, fouilles et monuments anciens'],
    ['L\'atlante parte dall\'archeologia: i templi e le fortezze dell\'antichità sono già fra i siti archeologici. Tocca una categoria per aggiungere alla mappa i luoghi più recenti, fino al 1700.', 'The atlas starts from archaeology: temples and fortresses of antiquity are already among the archaeological sites. Tap a category to add later places, up to 1700, to the map.', 'El atlas parte de la arqueología: los templos y fortalezas de la Antigüedad ya están entre los sitios arqueológicos. Toca una categoría para añadir al mapa los lugares más recientes, hasta 1700.', 'L\'atlas part de l\'archéologie : les temples et forteresses de l\'Antiquité figurent déjà parmi les sites archéologiques. Touchez une catégorie pour ajouter à la carte les lieux plus récents, jusqu\'en 1700.'],
    ['Siti archeologici, templi, castelli e luoghi UNESCO del mondo', 'Archaeological sites, temples, castles and UNESCO places of the world', 'Sitios arqueológicos, templos, castillos y lugares UNESCO del mundo', 'Sites archéologiques, temples, châteaux et lieux UNESCO du monde'],
    ['Vai a una città, un paese o una nazione', 'Go to a city, a village or a country', 'Ir a una ciudad, un pueblo o un país', 'Aller à une ville, un village ou un pays'],
    ['Vai a città, paese, nazione…', 'Go to city, village, country…', 'Ir a ciudad, pueblo, país…', 'Aller à ville, village, pays…'],
    ['Vai', 'Go', 'Ir', 'Aller'],
    ['Siti vicino a me', 'Sites near me', 'Sitios cerca de mí', 'Sites près de moi'],
    ['Porta la mappa dove ti trovi ed elenca i siti dal più vicino', 'Moves the map to where you are and lists the sites from the nearest', 'Lleva el mapa a donde estás y enumera los sitios desde el más cercano', 'Déplace la carte là où vous êtes et liste les sites du plus proche'],
    ['Cerco il luogo…', 'Looking for the place…', 'Buscando el lugar…', 'Recherche du lieu…'],
    ['Non trovo questo luogo. Prova a scriverlo in un altro modo.', 'This place was not found. Try writing it another way.', 'No encuentro este lugar. Prueba a escribirlo de otra manera.', 'Lieu introuvable. Essayez de l\'écrire autrement.'],
    ['Il servizio che cerca i luoghi non risponde. Riprova fra poco.', 'The place search service is not answering. Try again shortly.', 'El servicio de búsqueda de lugares no responde. Vuelve a intentarlo dentro de poco.', 'Le service de recherche de lieux ne répond pas. Réessayez bientôt.'],
    ['Non è quello giusto? Scegli qui:', 'Not the right one? Choose here:', '¿No es el correcto? Elige aquí:', 'Ce n\'est pas le bon ? Choisissez ici :'],
    ['{n} siti con scheda attorno a {luogo}, dal più vicino.', '{n} sites with a page around {luogo}, nearest first.', '{n} sitios con ficha alrededor de {luogo}, del más cercano al más lejano.', '{n} sites avec fiche autour de {luogo}, du plus proche au plus éloigné.'],
    ['Cerco la tua posizione…', 'Finding your position…', 'Buscando tu posición…', 'Recherche de votre position…'],
    ['Non riesco a sapere dove sei: controlla di aver dato il permesso per la posizione.', 'Your position could not be found: check that you allowed access to your location.', 'No consigo saber dónde estás: comprueba que has dado permiso para la ubicación.', 'Impossible de savoir où vous êtes : vérifiez que vous avez autorisé la localisation.'],
    ['la tua posizione', 'your position', 'tu posición', 'votre position'],
    ['Sei qui', 'You are here', 'Estás aquí', 'Vous êtes ici'],
    ['a {km} km', '{km} km away', 'a {km} km', 'à {km} km'],
    ['Nomi e confini', 'Names and borders', 'Nombres y fronteras', 'Noms et frontières'],
    ['Mostra o nasconde nomi di città e paesi, confini, fiumi, laghi e monti sopra il satellite', 'Shows or hides names of cities and villages, borders, rivers, lakes and mountains over the satellite view', 'Muestra u oculta nombres de ciudades y pueblos, fronteras, ríos, lagos y montañas sobre el satélite', 'Affiche ou masque les noms de villes et villages, frontières, rivières, lacs et montagnes sur la vue satellite'],
    ['Condividi', 'Share', 'Compartir', 'Partager'],
    ['Link copiato', 'Link copied', 'Enlace copiado', 'Lien copié'],
    ['Non riesco a copiare il link', 'The link could not be copied', 'No se ha podido copiar el enlace', 'Impossible de copier le lien'],
    ['Sito ufficiale', 'Official website', 'Sitio oficial', 'Site officiel'],
    ['Si apre in una nuova scheda: {indirizzo}', 'Opens in a new tab: {indirizzo}', 'Se abre en una pestaña nueva: {indirizzo}', 'S\'ouvre dans un nouvel onglet : {indirizzo}'],
    ['Foto precedente', 'Previous photo', 'Foto anterior', 'Photo précédente'],
    ['Foto successiva', 'Next photo', 'Foto siguiente', 'Photo suivante'],
    ['Autore e licenza', 'Author and licence', 'Autor y licencia', 'Auteur et licence'],
    ['Fotografia di {nome}', 'Photograph of {nome}', 'Fotografía de {nome}', 'Photographie de {nome}'],

    ['Sito minore della zona', 'Minor site in this area', 'Sitio menor de la zona', 'Site mineur des environs'],
    ['Carico le informazioni…', 'Loading the information…', 'Cargando la información…', 'Chargement des informations…'],
    ['Per questo sito gli archivi mondiali hanno solo nome e posizione: non esiste ancora una pagina di Wikipedia in italiano o in inglese.', 'For this site the world archives only have name and position: there is no Wikipedia page in Italian or English yet.', 'Para este sitio los archivos mundiales solo tienen nombre y posición: aún no existe una página de Wikipedia en italiano o en inglés.', 'Pour ce site, les archives mondiales n\'ont que le nom et la position : il n\'existe pas encore de page Wikipédia en italien ou en anglais.'],
    ['Non sono riuscito a leggere la descrizione di questo sito.', 'The description of this site could not be loaded.', 'No se ha podido cargar la descripción de este sitio.', 'Impossible de charger la description de ce site.'],
    ['Qui ci sono moltissimi siti minori: ne mostro {n}. Avvicina ancora per vederli tutti.', 'There are a great many minor sites here: {n} are shown. Zoom in further to see them all.', 'Aquí hay muchísimos sitios menores: se muestran {n}. Acerca más para verlos todos.', 'Il y a ici de très nombreux sites mineurs : {n} sont affichés. Zoomez encore pour les voir tous.'],
    ['{n} siti minori in questa zona (puntini grigi: scuri se hanno una descrizione).', '{n} minor sites in this area (grey dots: dark if they have a description).', '{n} sitios menores en esta zona (puntitos grises: oscuros si tienen descripción).', '{n} sites mineurs dans cette zone (points gris : foncés s\'ils ont une description).'],
    ['Avvicina molto la mappa su una zona per vedere anche i siti minori.', 'Zoom right in on an area to see its minor sites too.', 'Acerca mucho el mapa a una zona para ver también sus sitios menores.', 'Zoomez fortement sur une zone pour voir aussi ses sites mineurs.'],
    ['Cerco i siti minori di questa zona…', 'Looking for minor sites in this area…', 'Buscando los sitios menores de esta zona…', 'Recherche des sites mineurs de cette zone…'],
    ['Gli archivi mondiali non rispondono in questo momento. Riprova fra poco spostando la mappa.', 'The world archives are not responding right now. Try again shortly by moving the map.', 'Los archivos mundiales no responden en este momento. Vuelve a intentarlo dentro de poco moviendo el mapa.', 'Les archives mondiales ne répondent pas pour le moment. Réessayez dans un instant en déplaçant la carte.'],

    ['Confronto fra siti', 'Site comparison', 'Comparación de sitios', 'Comparaison de sites'],
    ['Apri la scheda di un sito e premi “Aggiungi al confronto” (fino a tre siti) per vederli qui fianco a fianco.', 'Open the page of a site and press “Add to comparison” (up to three sites) to see them here side by side.', 'Abre la ficha de un sitio y pulsa «Añadir a la comparación» (hasta tres sitios) para verlos aquí uno junto a otro.', 'Ouvrez la fiche d\'un site et appuyez sur « Ajouter à la comparaison » (jusqu\'à trois sites) pour les voir ici côte à côte.'],
    ['Togli {nome} dal confronto', 'Remove {nome} from the comparison', 'Quitar {nome} de la comparación', 'Retirer {nome} de la comparaison'],
    ['Epoca', 'Period', 'Época', 'Époque'],
    ['Tipo', 'Type', 'Tipo', 'Type'],
    ['non indicato', 'not given', 'no indicado', 'non indiqué'],
    ['sì', 'yes', 'sí', 'oui'],
    ['non risulta', 'not listed', 'no consta', 'non répertorié'],
    ['{a} e {b} distano {km} km in linea d\'aria', '{a} and {b} are {km} km apart as the crow flies', '{a} y {b} distan {km} km en línea recta', '{a} et {b} sont distants de {km} km à vol d\'oiseau'],
    ['{nome} è più antico di circa {anni} anni', '{nome} is about {anni} years older', '{nome} es unos {anni} años más antiguo', '{nome} est plus ancien d\'environ {anni} ans'],
    ['Calcolati sui siti che stai vedendo con i filtri attuali.', 'Calculated on the sites you are viewing with the current filters.', 'Calculados sobre los sitios que estás viendo con los filtros actuales.', 'Calculés sur les sites affichés avec les filtres actuels.'],
    ['Calcolati su tutti i siti con scheda.', 'Calculated on all the sites with a page.', 'Calculados sobre todos los sitios con ficha.', 'Calculés sur tous les sites avec fiche.'],
    ['Cambia ricerca, epoche o viaggio nel tempo e i numeri si aggiornano.', 'Change the search, the periods or the time slider and the figures update.', 'Cambia la búsqueda, las épocas o el viaje en el tiempo y las cifras se actualizan.', 'Modifiez la recherche, les époques ou le voyage dans le temps et les chiffres se mettent à jour.'],
    ['paesi', 'countries', 'países', 'pays'],
    ['Patrimonio UNESCO (secondo Wikidata)', 'UNESCO World Heritage (according to Wikidata)', 'Patrimonio de la UNESCO (según Wikidata)', 'Patrimoine de l\'UNESCO (selon Wikidata)'],
    ['con anno di scoperta registrato', 'with a recorded year of discovery', 'con año de descubrimiento registrado', 'avec année de découverte enregistrée'],
    ['Siti per epoca', 'Sites by period', 'Sitios por época', 'Sites par époque'],
    ['Per i siti senza data registrata l\'epoca è stimata dalle parole della descrizione, quando possibile.', 'For sites with no recorded date the period is estimated from the words of the description, when possible.', 'Para los sitios sin fecha registrada la época se estima a partir de las palabras de la descripción, cuando es posible.', 'Pour les sites sans date enregistrée, l\'époque est estimée d\'après les mots de la description, quand c\'est possible.'],
    ['Quando sono stati scoperti', 'When they were discovered', 'Cuándo fueron descubiertos', 'Quand ils ont été découverts'],
    ['Solo i {n} siti per cui gli archivi registrano l\'anno della scoperta.', 'Only the {n} sites for which the archives record the year of discovery.', 'Solo los {n} sitios para los que los archivos registran el año del descubrimiento.', 'Seulement les {n} sites dont les archives enregistrent l\'année de découverte.'],
    ['I paesi con più siti', 'The countries with the most sites', 'Los países con más sitios', 'Les pays avec le plus de sites'],
    ['I tipi di sito più frequenti', 'The most common types of site', 'Los tipos de sitio más frecuentes', 'Les types de site les plus fréquents'],
    ['Chi ha scoperto più siti', 'Who discovered the most sites', 'Quién descubrió más sitios', 'Qui a découvert le plus de sites'],
    ['Secondo i dati registrati su Wikidata, che sono incompleti.', 'According to the data recorded on Wikidata, which are incomplete.', 'Según los datos registrados en Wikidata, que son incompletos.', 'Selon les données enregistrées sur Wikidata, qui sont incomplètes.'],
    ['I dieci più antichi', 'The ten oldest', 'Los diez más antiguos', 'Les dix plus anciens'],
    ['Le scoperte più recenti', 'The most recent discoveries', 'Los descubrimientos más recientes', 'Les découvertes les plus récentes'],
    ['I più vicini a noi nel tempo', 'The closest to us in time', 'Los más cercanos a nosotros en el tiempo', 'Les plus proches de nous dans le temps'],
    ['scoperto nel {anno}', 'discovered in {anno}', 'descubierto en {anno}', 'découvert en {anno}'],
    ['Dati: Wikidata (CC0). Testi: Wikipedia in italiano e in altre lingue (CC BY-SA 4.0).', 'Data: Wikidata (CC0). Texts: Wikipedia in Italian and in other languages (CC BY-SA 4.0).', 'Datos: Wikidata (CC0). Textos: Wikipedia en italiano y en otros idiomas (CC BY-SA 4.0).', 'Données : Wikidata (CC0). Textes : Wikipédia en italien et dans d\'autres langues (CC BY-SA 4.0).'],
    ['I numeri riflettono ciò che è registrato in questi archivi, non tutto ciò che esiste.', 'The figures reflect what is recorded in these archives, not everything that exists.', 'Las cifras reflejan lo que está registrado en estos archivos, no todo lo que existe.', 'Les chiffres reflètent ce qui est enregistré dans ces archives, pas tout ce qui existe.'],

    /* nomi antichi dei luoghi (Pleiades) e le loro lingue */
    ['Nome antico', 'Ancient name', 'Nombre antiguo', 'Nom antique'],
    ['Nomi antichi', 'Ancient names', 'Nombres antiguos', 'Noms antiques'],
    ['secondo Pleiades', 'according to Pleiades', 'según Pleiades', 'selon Pleiades'],
    ['latino', 'Latin', 'latín', 'latin'], ['greco antico', 'Ancient Greek', 'griego antiguo', 'grec ancien'],
    ['greco miceneo', 'Mycenaean Greek', 'griego micénico', 'grec mycénien'], ['accadico', 'Akkadian', 'acadio', 'akkadien'],
    ['sumerico', 'Sumerian', 'sumerio', 'sumérien'], ['egizio antico', 'Ancient Egyptian', 'egipcio antiguo', 'égyptien ancien'],
    ['ebraico antico', 'Ancient Hebrew', 'hebreo antiguo', 'hébreu ancien'], ['ittita', 'Hittite', 'hitita', 'hittite'],
    ['copto', 'Coptic', 'copto', 'copte'], ['aramaico', 'Aramaic', 'arameo', 'araméen'], ['siriaco', 'Syriac', 'siríaco', 'syriaque'],
    ['medio persiano', 'Middle Persian', 'persa medio', 'moyen-perse'], ['persiano antico', 'Old Persian', 'persa antiguo', 'vieux-perse'],
    ['etrusco', 'Etruscan', 'etrusco', 'étrusque'], ['elamita', 'Elamite', 'elamita', 'élamite'], ['fenicio', 'Phoenician', 'fenicio', 'phénicien'],
    ['ugaritico', 'Ugaritic', 'ugarítico', 'ougaritique'], ['urarteo', 'Urartian', 'urartiano', 'ourartéen'],
    ['sudarabico antico', 'Old South Arabian', 'sudarábigo antiguo', 'sudarabique ancien'], ['licio', 'Lycian', 'licio', 'lycien'],

    /* nomi delle lingue dei testi */
    ['italiano', 'Italian', 'italiano', 'italien'], ['inglese', 'English', 'inglés', 'anglais'],
    ['francese', 'French', 'francés', 'français'], ['spagnolo', 'Spanish', 'español', 'espagnol'],
    ['tedesco', 'German', 'alemán', 'allemand'], ['portoghese', 'Portuguese', 'portugués', 'portugais'],
    ['catalano', 'Catalan', 'catalán', 'catalan'], ['olandese', 'Dutch', 'neerlandés', 'néerlandais'],
    ['russo', 'Russian', 'ruso', 'russe'], ['polacco', 'Polish', 'polaco', 'polonais'],
    ['svedese', 'Swedish', 'sueco', 'suédois'], ['greco', 'Greek', 'griego', 'grec'],
    ['turco', 'Turkish', 'turco', 'turc'], ['arabo', 'Arabic', 'árabe', 'arabe'],
    ['ebraico', 'Hebrew', 'hebreo', 'hébreu'], ['giapponese', 'Japanese', 'japonés', 'japonais'],
    ['cinese', 'Chinese', 'chino', 'chinois'], ['ucraino', 'Ukrainian', 'ucraniano', 'ukrainien'],
    ['ceco', 'Czech', 'checo', 'tchèque'], ['danese', 'Danish', 'danés', 'danois'],
    ['norvegese', 'Norwegian', 'noruego', 'norvégien'], ['finlandese', 'Finnish', 'finés', 'finnois'],
    ['ungherese', 'Hungarian', 'húngaro', 'hongrois'], ['rumeno', 'Romanian', 'rumano', 'roumain'],
    ['bulgaro', 'Bulgarian', 'búlgaro', 'bulgare'], ['serbo', 'Serbian', 'serbio', 'serbe'],
    ['croato', 'Croatian', 'croata', 'croate'], ['persiano', 'Persian', 'persa', 'persan'],
    ['coreano', 'Korean', 'coreano', 'coréen'], ['armeno', 'Armenian', 'armenio', 'arménien'],
    ['georgiano', 'Georgian', 'georgiano', 'géorgien'], ['basco', 'Basque', 'vasco', 'basque'],
    ['galiziano', 'Galician', 'gallego', 'galicien'], ['macedone', 'Macedonian', 'macedonio', 'macédonien'],
    ['gallese', 'Welsh', 'galés', 'gallois'], ['uzbeco', 'Uzbek', 'uzbeko', 'ouzbek'],
    ['lituano', 'Lithuanian', 'lituano', 'lituanien'], ['lettone', 'Latvian', 'letón', 'letton'],
    ['estone', 'Estonian', 'estonio', 'estonien'], ['bielorusso', 'Belarusian', 'bielorruso', 'biélorusse'],
    ['sloveno', 'Slovene', 'esloveno', 'slovène'], ['slovacco', 'Slovak', 'eslovaco', 'slovaque'],
    ['indonesiano', 'Indonesian', 'indonesio', 'indonésien'], ['vietnamita', 'Vietnamese', 'vietnamita', 'vietnamien'],
    ['thailandese', 'Thai', 'tailandés', 'thaï'], ['azero', 'Azerbaijani', 'azerí', 'azéri']
  ];

  /* ---------- Nomi di tipi, epoche, civiltà e luoghi scritti a mano ---------- */
  var NOMI = [
    ['Sito archeologico', 'Archaeological site', 'Sitio arqueológico', 'Site archéologique'],
    ['Relitto o nave antica', 'Wreck or ancient ship', 'Pecio o nave antigua', 'Épave ou navire ancien'],
    ['Arte rupestre', 'Rock art', 'Arte rupestre', 'Art rupestre'], ['Città', 'City', 'Ciudad', 'Ville'],
    ['Edificio per spettacoli', 'Entertainment building', 'Edificio para espectáculos', 'Édifice de spectacle'],
    ['Fortezza', 'Fortress', 'Fortaleza', 'Forteresse'], ['Fossili umani', 'Human fossils', 'Fósiles humanos', 'Fossiles humains'],
    ['Geoglifi', 'Geoglyphs', 'Geoglifos', 'Géoglyphes'], ['Megaliti', 'Megaliths', 'Megalitos', 'Mégalithes'],
    ['Necropoli', 'Necropolis', 'Necrópolis', 'Nécropole'], ['Palazzo', 'Palace', 'Palacio', 'Palais'],
    ['Relitto', 'Shipwreck', 'Pecio', 'Épave'], ['Resti umani', 'Human remains', 'Restos humanos', 'Restes humains'],
    ['Santuario', 'Sanctuary', 'Santuario', 'Sanctuaire'], ['Sito industriale', 'Industrial site', 'Sitio industrial', 'Site industriel'],
    ['Villaggio', 'Village', 'Poblado', 'Village'], ['Grande città', 'Major city', 'Gran ciudad', 'Grande ville'],
    /* tipi dei siti minori (OpenStreetMap) */
    ['Tumulo', 'Tumulus', 'Túmulo', 'Tumulus'], ['Megalito', 'Megalith', 'Megalito', 'Mégalithe'],
    ['Fortificazione', 'Fortification', 'Fortificación', 'Fortification'], ['Insediamento', 'Settlement', 'Asentamiento', 'Habitat'],
    ['Città antica', 'Ancient city', 'Ciudad antigua', 'Ville antique'], ['Tomba', 'Tomb', 'Tumba', 'Tombe'],
    ['Villa romana', 'Roman villa', 'Villa romana', 'Villa romaine'], ['Villa antica', 'Ancient villa', 'Villa antigua', 'Villa antique'],
    ['Tempio', 'Temple', 'Templo', 'Temple'], ['Luogo di culto', 'Place of worship', 'Lugar de culto', 'Lieu de culte'],
    ['Incisioni rupestri', 'Rock carvings', 'Grabados rupestres', 'Gravures rupestres'], ['Castelliere', 'Hillfort', 'Castro', 'Castellier'],
    ['Castello', 'Castle', 'Castillo', 'Château'], ['Terme', 'Baths', 'Termas', 'Thermes'],
    ['Acquedotto', 'Aqueduct', 'Acueducto', 'Aqueduc'], ['Teatro', 'Theatre', 'Teatro', 'Théâtre'],
    ['Anfiteatro', 'Amphitheatre', 'Anfiteatro', 'Amphithéâtre'], ['Chiesa', 'Church', 'Iglesia', 'Église'],
    ['Monastero', 'Monastery', 'Monasterio', 'Monastère'], ['Miniera antica', 'Ancient mine', 'Mina antigua', 'Mine ancienne'],
    ['Cava antica', 'Ancient quarry', 'Cantera antigua', 'Carrière ancienne'], ['Grotta', 'Cave', 'Cueva', 'Grotte'],
    ['Nuraghe', 'Nuraghe', 'Nuraga', 'Nuraghe'], ['Villaggio su palafitte', 'Pile-dwelling village', 'Poblado palafítico', 'Village palafittique'],
    ['Piramide', 'Pyramid', 'Pirámide', 'Pyramide'], ['Strada antica', 'Ancient road', 'Calzada antigua', 'Voie antique'],
    ['Sito produttivo', 'Production site', 'Sitio de producción', 'Site de production'],
    ['Allineamento di fosse', 'Pit alignment', 'Alineación de fosas', 'Alignement de fosses'],
    /* epoche stimate dal costruttore */
    ['Paleolitico', 'Palaeolithic', 'Paleolítico', 'Paléolithique'], ['Mesolitico', 'Mesolithic', 'Mesolítico', 'Mésolithique'],
    ['Neolitico', 'Neolithic', 'Neolítico', 'Néolithique'], ['età dei megaliti', 'age of the megaliths', 'época de los megalitos', 'époque des mégalithes'],
    ['età nuragica', 'Nuragic age', 'época nurágica', 'époque nuragique'], ['età del rame', 'Copper Age', 'Edad del Cobre', 'âge du cuivre'],
    ['età del bronzo', 'Bronze Age', 'Edad del Bronce', 'âge du bronze'], ['età minoica e micenea', 'Minoan and Mycenaean age', 'época minoica y micénica', 'époque minoenne et mycénienne'],
    ['antico Vicino Oriente', 'ancient Near East', 'antiguo Oriente Próximo', 'Proche-Orient ancien'],
    ['antico Egitto', 'ancient Egypt', 'antiguo Egipto', 'Égypte antique'], ['età del ferro', 'Iron Age', 'Edad del Hierro', 'âge du fer'],
    ['età etrusca', 'Etruscan age', 'época etrusca', 'époque étrusque'], ['età fenicio-punica', 'Phoenician-Punic age', 'época fenicio-púnica', 'époque phénico-punique'],
    ['tarda antichità', 'late antiquity', 'Antigüedad tardía', 'Antiquité tardive'], ['antichità classica', 'classical antiquity', 'Antigüedad clásica', 'Antiquité classique'],
    ['età greca', 'Greek age', 'época griega', 'époque grecque'], ['età celtica', 'Celtic age', 'época celta', 'époque celtique'],
    ['età romana', 'Roman period', 'época romana', 'époque romaine'], ['età bizantina', 'Byzantine period', 'época bizantina', 'époque byzantine'],
    ['civiltà maya', 'Maya civilisation', 'civilización maya', 'civilisation maya'],
    ['Medioevo', 'Middle Ages', 'Edad Media', 'Moyen Âge'], ['età azteca', 'Aztec age', 'época azteca', 'époque aztèque'],
    ['età inca', 'Inca age', 'época inca', 'époque inca'], ['preistoria', 'prehistory', 'prehistoria', 'préhistoire'],
    ['età antica', 'antiquity', 'Antigüedad', 'Antiquité'],
    ['periodo Jōmon (Giappone)', 'Jōmon period (Japan)', 'periodo Jōmon (Japón)', 'période Jōmon (Japon)'],
    ['periodo Yayoi (Giappone)', 'Yayoi period (Japan)', 'periodo Yayoi (Japón)', 'période Yayoi (Japon)'],
    ['periodo Kofun (Giappone)', 'Kofun period (Japan)', 'periodo Kofun (Japón)', 'période Kofun (Japon)'],
    /* civiltà delle schede dell'Atlante */
    ['Achemenidi', 'Achaemenids', 'Aqueménidas', 'Achéménides'], ['Anglosassoni', 'Anglo-Saxons', 'Anglosajones', 'Anglo-Saxons'],
    ['Akhenaton', 'Akhenaten', 'Akenatón', 'Akhenaton'], ['Antico Regno', 'Old Kingdom', 'Reino Antiguo', 'Ancien Empire'],
    ['Nuovo Regno', 'New Kingdom', 'Reino Nuevo', 'Nouvel Empire'], ['Ramses II', 'Ramesses II', 'Ramsés II', 'Ramsès II'],
    ['Assiri', 'Assyrians', 'Asirios', 'Assyriens'], ['Aztechi', 'Aztecs', 'Aztecas', 'Aztèques'], ['Mexica', 'Mexica', 'Mexicas', 'Mexicas'],
    ['Babilonesi', 'Babylonians', 'Babilonios', 'Babyloniens'], ['Buddhismo cinese', 'Chinese Buddhism', 'Budismo chino', 'Bouddhisme chinois'],
    ['Buddhismo del Gandhara', 'Buddhism of Gandhara', 'Budismo de Gandhara', 'Bouddhisme du Gandhara'],
    ['Buddhismo indiano', 'Indian Buddhism', 'Budismo indio', 'Bouddhisme indien'],
    ['Cacciatori-raccoglitori', 'Hunter-gatherers', 'Cazadores-recolectores', 'Chasseurs-cueilleurs'],
    ['Califfato di Cordova', 'Caliphate of Córdoba', 'Califato de Córdoba', 'Califat de Cordoue'],
    ['Cicladici', 'Cycladic people', 'Cicládicos', 'Cycladiques'],
    ['Civiltà della valle dell\'Indo', 'Indus Valley civilisation', 'Civilización del valle del Indo', 'Civilisation de la vallée de l\'Indus'],
    ['Civiltà di Caral', 'Caral civilisation', 'Civilización de Caral', 'Civilisation de Caral'],
    ['Civiltà nuragica', 'Nuragic civilisation', 'Civilización nurágica', 'Civilisation nuragique'],
    ['Coloni inglesi', 'English settlers', 'Colonos ingleses', 'Colons anglais'], ['Colonia inglese', 'English colony', 'Colonia inglesa', 'Colonie anglaise'],
    ['Cultura Chavín', 'Chavín culture', 'Cultura chavín', 'Culture de Chavín'], ['Cultura Moche', 'Moche culture', 'Cultura moche', 'Culture moche'],
    ['Cultura Nazca', 'Nazca culture', 'Cultura nazca', 'Culture nazca'],
    ['Cultura del Mississippi', 'Mississippian culture', 'Cultura misisipiana', 'Culture mississippienne'],
    ['Cultura di Hallstatt', 'Hallstatt culture', 'Cultura de Hallstatt', 'Culture de Hallstatt'],
    ['Cultura di San Agustín', 'San Agustín culture', 'Cultura de San Agustín', 'Culture de San Agustín'],
    ['Cultura di Varna', 'Varna culture', 'Cultura de Varna', 'Culture de Varna'],
    ['Dinastia Qin', 'Qin dynasty', 'Dinastía Qin', 'Dynastie Qin'], ['Dinastia Sailendra', 'Sailendra dynasty', 'Dinastía Sailendra', 'Dynastie Sailendra'],
    ['Dinastia Saudeleur', 'Saudeleur dynasty', 'Dinastía Saudeleur', 'Dynastie Saudeleur'], ['Dinastia Shang', 'Shang dynasty', 'Dinastía Shang', 'Dynastie Shang'],
    ['Dinastia Zagwe', 'Zagwe dynasty', 'Dinastía Zagüe', 'Dynastie Zagwé'], ['Etruschi', 'Etruscans', 'Etruscos', 'Étrusques'],
    ['Età contemporanea', 'Contemporary age', 'Edad contemporánea', 'Époque contemporaine'],
    ['Età del bronzo anatolica', 'Anatolian Bronze Age', 'Edad del Bronce anatólica', 'Âge du bronze anatolien'],
    ['Età del bronzo del Sud-est asiatico', 'Bronze Age of South-East Asia', 'Edad del Bronce del Sudeste Asiático', 'Âge du bronze de l\'Asie du Sud-Est'],
    ['Fenici', 'Phoenicians', 'Fenicios', 'Phéniciens'], ['Punici', 'Punics', 'Púnicos', 'Puniques'],
    ['Giudaismo del Secondo Tempio', 'Second Temple Judaism', 'Judaísmo del Segundo Templo', 'Judaïsme du Second Temple'],
    ['Giudei', 'Judaeans', 'Judíos', 'Judéens'], ['Greci', 'Greeks', 'Griegos', 'Grecs'],
    ['Media età della pietra', 'Middle Stone Age', 'Edad de Piedra Media', 'Middle Stone Age'],
    ['Impero Maurya e successori', 'Maurya Empire and successors', 'Imperio Maurya y sucesores', 'Empire maurya et successeurs'],
    ['Impero Vijayanagara', 'Vijayanagara Empire', 'Imperio Vijayanagara', 'Empire de Vijayanagara'],
    ['Impero khmer', 'Khmer Empire', 'Imperio jemer', 'Empire khmer'],
    ['Impero persiano achemenide', 'Achaemenid Persian Empire', 'Imperio persa aqueménida', 'Empire perse achéménide'],
    ['Inca', 'Inca', 'Incas', 'Incas'], ['Indo-Greci', 'Indo-Greeks', 'Indogriegos', 'Indo-Grecs'],
    ['Inghilterra dei Tudor', 'Tudor England', 'Inglaterra de los Tudor', 'Angleterre des Tudor'], ['Ittiti', 'Hittites', 'Hititas', 'Hittites'],
    ['Kushana', 'Kushans', 'Kushán', 'Kouchans'], ['Lucani', 'Lucanians', 'Lucanos', 'Lucaniens'],
    ['Macedoni', 'Macedonians', 'Macedonios', 'Macédoniens'], ['Maya', 'Maya', 'Mayas', 'Mayas'], ['Micenei', 'Mycenaeans', 'Micénicos', 'Mycéniens'],
    ['Minoici', 'Minoans', 'Minoicos', 'Minoens'], ['Mixtechi', 'Mixtecs', 'Mixtecos', 'Mixtèques'], ['Nabatei', 'Nabataeans', 'Nabateos', 'Nabatéens'],
    ['Neolitico ed età del bronzo', 'Neolithic and Bronze Age', 'Neolítico y Edad del Bronce', 'Néolithique et âge du bronze'],
    ['Neolitico maltese', 'Maltese Neolithic', 'Neolítico maltés', 'Néolithique maltais'],
    ['Neolitico preceramico', 'Pre-Pottery Neolithic', 'Neolítico precerámico', 'Néolithique précéramique'],
    ['Olmechi', 'Olmecs', 'Olmecas', 'Olmèques'], ['Osci', 'Oscans', 'Oscos', 'Osques'],
    ['Paleolitico superiore', 'Upper Palaeolithic', 'Paleolítico superior', 'Paléolithique supérieur'],
    ['Aurignaziano', 'Aurignacian', 'Auriñaciense', 'Aurignacien'], ['Palmireni', 'Palmyrenes', 'Palmirenos', 'Palmyréniens'],
    ['Periodo Jōmon', 'Jōmon period', 'Periodo Jōmon', 'Période Jōmon'], ['Periodo Kofun', 'Kofun period', 'Periodo Kofun', 'Période Kofun'],
    ['Polinesiani', 'Polynesians', 'Polinesios', 'Polynésiens'],
    ['Popoli Pueblo ancestrali', 'Ancestral Pueblo peoples', 'Pueblos ancestrales', 'Peuples pueblos ancestraux'],
    ['Popoli del delta interno del Niger', 'Peoples of the Inner Niger Delta', 'Pueblos del delta interior del Níger', 'Peuples du delta intérieur du Niger'],
    ['Popoli preistorici del Sahara', 'Prehistoric peoples of the Sahara', 'Pueblos prehistóricos del Sahara', 'Peuples préhistoriques du Sahara'],
    ['Primi Australiani', 'First Australians', 'Primeros australianos', 'Premiers Australiens'],
    ['Primi abitanti delle Americhe', 'First inhabitants of the Americas', 'Primeros habitantes de América', 'Premiers habitants des Amériques'],
    ['Primi ominidi', 'Early hominins', 'Primeros homínidos', 'Premiers hominidés'],
    ['Regno Chimú', 'Chimú kingdom', 'Reino chimú', 'Royaume chimú'], ['Regno di Aksum', 'Kingdom of Aksum', 'Reino de Aksum', 'Royaume d\'Aksoum'],
    ['Regno di Anuradhapura', 'Kingdom of Anuradhapura', 'Reino de Anuradhapura', 'Royaume d\'Anuradhapura'],
    ['Regno di Erode', 'Kingdom of Herod', 'Reino de Herodes', 'Royaume d\'Hérode'], ['Regno di Kush', 'Kingdom of Kush', 'Reino de Kush', 'Royaume de Koush'],
    ['Regno di Silla', 'Kingdom of Silla', 'Reino de Silla', 'Royaume de Silla'], ['Regno di Svezia', 'Kingdom of Sweden', 'Reino de Suecia', 'Royaume de Suède'],
    ['Rivoluzione industriale', 'Industrial Revolution', 'Revolución Industrial', 'Révolution industrielle'],
    ['Romani', 'Romans', 'Romanos', 'Romains'], ['Rus\' medievale', 'Medieval Rus\'', 'Rus medieval', 'Rus\' médiévale'],
    ['Sanniti', 'Samnites', 'Samnitas', 'Samnites'], ['Sogdiani', 'Sogdians', 'Sogdianos', 'Sogdiens'], ['Sumeri', 'Sumerians', 'Sumerios', 'Sumériens'],
    ['Tarda età del bronzo', 'Late Bronze Age', 'Edad del Bronce tardía', 'Âge du bronze final'],
    ['Via della Seta', 'Silk Road', 'Ruta de la Seda', 'Route de la soie'], ['Vichinghi', 'Vikings', 'Vikingos', 'Vikings'],
    ['Zapotechi', 'Zapotecs', 'Zapotecas', 'Zapotèques'],
    /* luoghi che gli archivi chiamano in altro modo */
    ['Pompei', 'Pompeii', 'Pompeya', 'Pompéi'], ['Babilonia', 'Babylon', 'Babilonia', 'Babylone'],
    ['Cisgiordania', 'West Bank', 'Cisjordania', 'Cisjordanie'], ['Oceano Atlantico', 'Atlantic Ocean', 'Océano Atlántico', 'Océan Atlantique'],
    ['Creta', 'Crete', 'Creta', 'Crète'], ['Santorini', 'Santorini', 'Santorini', 'Santorin'], ['Orcadi', 'Orkney', 'Orcadas', 'Orcades'],
    ['Palestina', 'Palestine', 'Palestina', 'Palestine'], ['Micronesia', 'Micronesia', 'Micronesia', 'Micronésie'],
    ['Stati Uniti', 'United States', 'Estados Unidos', 'États-Unis'], ['Corea del Sud', 'South Korea', 'Corea del Sur', 'Corée du Sud'],
    ['Cina', 'China', 'China', 'Chine'], ['Regno Unito', 'United Kingdom', 'Reino Unido', 'Royaume-Uni']
  ];

  /* Parole che compaiono nelle datazioni scritte a mano. */
  var FRASI_DATA = [
    ['edifici principali', 'main buildings', 'edificios principales', 'édifices principaux'],
    ['giochi dal', 'games from', 'juegos desde el', 'jeux depuis'],
    ['palazzo dal', 'palace from', 'palacio desde el', 'palais depuis'],
    ['sepolta intorno al', 'buried around', 'sepultada hacia el', 'ensevelie vers'],
    ['tombe reali del', 'royal tombs of the', 'tumbas reales del', 'tombes royales du'],
    ['resti soprattutto romani', 'remains mostly Roman', 'restos sobre todo romanos', 'vestiges surtout romains'],
    ['capitale assira dal', 'Assyrian capital from', 'capital asiria desde el', 'capitale assyrienne depuis'],
    ['per duemila anni', 'for two thousand years', 'durante dos mil años', 'pendant deux mille ans'],
    ['datazione discussa', 'dating debated', 'datación discutida', 'datation débattue'],
    ['posizione approssimata', 'approximate position', 'posición aproximada', 'position approximative'],
    ['massimo splendore', 'heyday', 'máximo esplendor', 'apogée'],
    ['età romana', 'Roman period', 'época romana', 'époque romaine'],
    ['età bizantina', 'Byzantine period', 'época bizantina', 'époque byzantine'],
    ['tradizione', 'traditional date', 'tradición', 'tradition'],
    ['pitture', 'paintings', 'pinturas', 'peintures'],
    ['apice', 'peak', 'apogeo', 'apogée'],
    ['inizio', 'early', 'principios del', 'début du'],
    ['fine', 'late', 'finales del', 'fin du'],
    ['oggi', 'today', 'hoy', 'aujourd\'hui']
  ];

  function tavola(lista) {
    var out = { en: {}, es: {}, fr: {} };
    lista.forEach(function (v) {
      out.en[v[0]] = v[1]; out.es[v[0]] = v[2]; out.fr[v[0]] = v[3];
    });
    return out;
  }
  function tavolaMinuscola(lista) {
    var out = { en: {}, es: {}, fr: {} };
    lista.forEach(function (v) {
      var k = v[0].toLowerCase();
      out.en[k] = v[1]; out.es[k] = v[2]; out.fr[k] = v[3];
    });
    return out;
  }
  var T = tavola(VOCI), N = tavolaMinuscola(NOMI);
  var scaricati = { en: {}, es: {}, fr: {} }, nomiSiti = { en: {}, es: {}, fr: {} }, soloInglese = {};

  function imposta(codice) { attuale = CODICI.indexOf(codice) !== -1 ? codice : 'it'; return attuale; }

  /* Traduce un testo dell'interfaccia; {nome} viene sostituito con il valore dato. */
  function t(testo, valori) {
    var r = (attuale !== 'it' && T[attuale][testo]) || testo;
    if (valori) r = r.replace(/\{(\w+)\}/g, function (m, k) { return valori[k] !== undefined ? valori[k] : m; });
    return r;
  }

  /* Riceve i nomi scaricati dagli archivi (dati/nomi_tr.json). */
  function carica(dati) {
    if (!dati) return;
    ['en', 'es', 'fr'].forEach(function (l) {
      scaricati[l] = (dati.nomi && dati.nomi[l]) || {};
      nomiSiti[l] = (dati.siti && dati.siti[l]) || {};
    });
    soloInglese = {};
    (dati.nomeInglese || []).forEach(function (id) { soloInglese[id] = 1; });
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

  /* Tutti i nomi di una scheda nelle altre lingue (inglese, castigliano, francese): servono alla ricerca,
     che deve trovare «Knossos» o «Pompéi» qualunque sia la lingua dell'app. */
  function nomiSitoOvunque(id, inItaliano) {
    var chiave = String(inItaliano).toLowerCase(), fatti = [];
    ['en', 'es', 'fr'].forEach(function (l) {
      var n = nomiSiti[l][id] || N[l][chiave];
      if (n && fatti.indexOf(n) === -1) fatti.push(n);
    });
    return fatti;
  }

  /* Nome di una scheda dell'Atlante nella lingua attuale (titolo della pagina di Wikipedia in quella lingua). */
  function nomeSito(id, inItaliano) {
    if (attuale === 'it') return inItaliano;
    return nomiSiti[attuale][id] || N[attuale][String(inItaliano).toLowerCase()] || inItaliano;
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
    var nomi = { en: ['c.', 'century', 'millennium'], es: ['s.', 'siglo', 'milenio'], fr: ['s.', 'siècle', 'millénaire'] }[attuale];
    if (attuale === 'en') return lista.map(function (r) { return ordinaleInglese(daRomano(r)); }).join('–') + ' ' + nomi[parola];
    if (attuale === 'es') return parola === 2 ? lista.join('–') + ' ' + nomi[2] : nomi[parola] + ' ' + lista.join('–');
    return lista.map(function (r) { return r + (r === 'I' ? 'er' : 'e'); }).join('–') + ' ' + nomi[parola];
  }
  function cifre(testo) {                 // 36.000 -> 36,000 (en) o 36 000 (fr); 3,2 -> 3.2 (en)
    if (attuale === 'en') return testo.replace(/(\d)\.(\d{3})/g, '$1§$2').replace(/(\d),(\d)/g, '$1.$2').replace(/§/g, ',');
    if (attuale === 'fr') return testo.replace(/(\d)\.(\d{3})/g, '$1 $2');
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
    var frasi = FRASI_DATA.map(function (v) { return [v[0], v[{ en: 1, es: 2, fr: 3 }[L]]]; });
    frasi.forEach(function (f) {
      x = x.replace(new RegExp('(^|[^a-zà-ú])' + f[0] + '(?![a-zà-ú])', 'g'), function (tutto, prima) { return prima + f[1]; });
    });
    /* «circa 36.000 anni fa», «da 36.000 a 13.000 anni fa», «3,2 milioni di anni fa» */
    x = x.replace(/((?:da )?(?:circa )?)([\d.,]+(?:[–-][\d.,]+| a [\d.,]+)?) (milioni di )?anni fa( circa)?/g,
      function (tutto, prima, quanto, milioni, dopo) {
        var circa = /circa/.test(prima) || dopo, da = /^da /.test(prima);
        quanto = quanto.replace(' a ', '–');
        var appr = circa ? { en: 'about ', es: 'unos ', fr: 'environ ' }[L] : '';
        var unita = milioni ? { en: ' million years', es: ' millones de años', fr: ' millions d\'années' }[L]
          : { en: ' years', es: ' años', fr: ' ans' }[L];
        var corpo = appr + quanto + unita;
        if (L === 'en') return (da ? 'from ' : '') + corpo + ' ago';
        if (L === 'es') return (da ? 'desde ' : '') + 'hace ' + corpo;
        return (da ? 'depuis ' : '') + 'il y a ' + corpo;
      });
    x = x.replace(/\b((?:[IVXLC]+)(?:–[IVXLC]+)*) sec\./g, function (tutto, r) { return secoli(r, 0); });
    x = x.replace(/\b((?:[IVXLC]+)(?:–[IVXLC]+)*) secolo/g, function (tutto, r) { return secoli(r, 1); });
    x = x.replace(/\b((?:[IVXLC]+)(?:–[IVXLC]+)*) millennio/g, function (tutto, r) { return secoli(r, 2); });
    x = x.replace(/\banni (\d{3,4})/g, function (tutto, a) { return { en: a + 's', es: 'años ' + a, fr: 'années ' + a }[L]; });
    x = x.replace(/\b(?:dall['’]|dal )(?=\d+(?:st|nd|rd|th)|[IVXLC]+e)/g, { en: 'from the ', es: 'desde el ', fr: 'depuis le ' }[L])
      .replace(/\bdall['’]/g, { en: 'from ', es: 'desde el ', fr: 'depuis ' }[L])
      .replace(/\bdal /g, { en: 'from ', es: 'desde el ', fr: 'depuis ' }[L])
      .replace(/ al (?=[IVXLC\d])/g, { en: ' to ', es: ' al ', fr: ' au ' }[L])
      .replace(/ circa(?=$| [–-]|[,;)]| \()/g, { en: ' approx.', es: ' aprox.', fr: ' env.' }[L])
      .replace(/\bcirca /g, { en: 'about ', es: 'unos ', fr: 'environ ' }[L])
      .replace(/a\.C\./g, { en: 'BC', es: 'a. C.', fr: 'av. J.-C.' }[L])
      .replace(/d\.C\./g, { en: 'AD', es: 'd. C.', fr: 'apr. J.-C.' }[L]);
    return cifre(x);
  }

  return {
    CODICI: CODICI, NOMI_LINGUE: NOMI_LINGUE, imposta: imposta, attuale: function () { return attuale; },
    t: t, nome: nome, nomeSito: nomeSito, nomiSitoOvunque: nomiSitoOvunque, linguaNomeSito: linguaNomeSito, data: data, numero: numero, carica: carica,
    voci: function () { return VOCI; }
  };
})();
if (typeof module !== 'undefined') module.exports = Lingue;
