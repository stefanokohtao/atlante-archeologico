/* Le pagine dei siti nella lingua scelta nell'Atlante (stessa memoria del browser) o con i bottoni in cima.
   Scritto da strumenti/pagine_luoghi.py. Le scritte fisse hanno un numero (data-t), tipi/paesi/civiltà hanno class="p"
   e si traducono con parole/<lingua>.json, le date hanno le traduzioni negli attributi data-en, data-es… */
(function () {
  var SCRITTE = [["Type of place", "Tipo de lugar", "Type de lieu", "Tipus de lloc"], ["Country", "País", "Pays", "País"], ["Dating", "Datación", "Datation", "Datació"], ["Civilisation", "Civilización", "Civilisation", "Civilització"], ["Coordinates", "Coordenadas", "Coordonnées", "Coordenades"], ["Open in the Atlas, on the map", "Abrir en el Atlas, en el mapa", "Ouvrir dans l'Atlas, sur la carte", "Obre a l'Atles, al mapa"], ["In other languages", "En otros idiomas", "Dans d'autres langues", "En altres llengües"], ["Nearby places", "Lugares cercanos", "Lieux proches", "Llocs propers"], ["All the sites in this country", "Todos los sitios de este país", "Tous les sites de ce pays", "Tots els jaciments d'aquest país"], ["Archaeological sites by country", "Sitios arqueológicos por país", "Sites archéologiques par pays", "Jaciments arqueològics per país"], ["The archaeology of the world: sites, excavations and ancient monuments", "La arqueología del mundo: sitios, excavaciones y monumentos antiguos", "L'archéologie du monde : sites, fouilles et monuments antiques", "L'arqueologia del món: jaciments, excavacions i monuments antics"], ["Open the Atlas", "Abrir el Atlas", "Ouvrir l'Atlas", "Obre l'Atles"], ["sites with a page", "sitios con una página", "sites avec une page", "jaciments amb una pàgina"], ["Summary from Wikipedia (CC BY-SA 4.0 licence).", "Resumen de Wikipedia (licencia CC BY-SA 4.0).", "Résumé de Wikipédia (licence CC BY-SA 4.0).", "Resum de la Viquipèdia (llicència CC BY-SA 4.0)."], ["Read the full article", "Leer el artículo completo", "Lire l'article complet", "Llegeix l'article sencer"], ["Description from Pleiades (CC BY 3.0 licence), written by:", "Descripción de Pleiades (licencia CC BY 3.0), escrita por:", "Description de Pleiades (licence CC BY 3.0), écrite par :", "Descripció de Pleiades (llicència CC BY 3.0), escrita per:"], ["Text written for the Atlas by an artificial intelligence program, based on these sources:", "Texto escrito para el Atlas por un programa de inteligencia artificial a partir de estas fuentes:", "Texte écrit pour l'Atlas par un programme d'intelligence artificielle à partir de ces sources :", "Text escrit per a l'Atles per un programa d'intel·ligència artificial a partir d'aquestes fonts:"], ["Page written for the Atlas.", "Ficha escrita para el Atlas.", "Fiche écrite pour l'Atlas.", "Fitxa escrita per a l'Atles."], ["Data: Wikidata (CC0).", "Datos: Wikidata (CC0).", "Données : Wikidata (CC0).", "Dades: Wikidata (CC0)."], ["Language", "Idioma", "Langue", "Llengua"], ["UNESCO World Heritage Site", "Patrimonio de la Humanidad de la UNESCO", "Patrimoine mondial de l'UNESCO", "Patrimoni de la Humanitat de la UNESCO"], ["Archaeological Atlas", "Atlas Arqueológico", "Atlas archéologique", "Atles Arqueològic"]];              // [inglese, castigliano, francese, catalano] per ogni numero
  var ALTRE = ['en', 'es', 'fr', 'ca'], LINGUE = ['it'].concat(ALTRE);
  var base = (document.currentScript && document.currentScript.src || '').replace(/lingua\.js.*$/, '');
  var parole = {};
  function scelta() {
    var l = '';
    try { l = new URLSearchParams(location.search).get('lingua') || ''; } catch (e) {}
    if (LINGUE.indexOf(l) >= 0) { try { localStorage.setItem('atlante-lingua', l); } catch (e) {} return l; }
    try { l = localStorage.getItem('atlante-lingua') || ''; } catch (e) {}
    return LINGUE.indexOf(l) < 0 ? 'it' : l;    // come l'Atlante: italiano, se non si è scelto altro
  }
  function prima(el) { if (!el.hasAttribute('data-it')) el.setAttribute('data-it', el.textContent); return el.getAttribute('data-it'); }
  function applica(l) {
    var i = ALTRE.indexOf(l), diz = parole[l] || {};
    document.documentElement.lang = l;
    document.querySelectorAll('[data-t]').forEach(function (el) {
      var it = prima(el), r = SCRITTE[+el.getAttribute('data-t')];
      el.textContent = i < 0 || !r ? it : r[i];
    });
    document.querySelectorAll('.p').forEach(function (el) { var it = prima(el); el.textContent = i < 0 ? it : (diz[it] || it); });
    document.querySelectorAll('[data-en],[data-es],[data-fr],[data-ca]').forEach(function (el) {
      var it = prima(el); el.textContent = i < 0 ? it : (el.getAttribute('data-' + l) || it);
    });
    /* in inglese: «1.2 km» col punto e W (west) al posto di O (ovest, oeste, ouest, oest) */
    document.querySelectorAll('.km').forEach(function (el) { var it = prima(el); el.textContent = l === 'en' ? it.replace(',', '.') : it; });
    document.querySelectorAll('.coord').forEach(function (el) { var it = prima(el); el.textContent = l === 'en' ? it.replace(/ O$/, ' W') : it; });
    document.querySelectorAll('[data-lingua]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lingua') === l); });
  }
  var voluta = '';
  function scegli(l) {
    voluta = l;
    if (l === 'it' || parole[l]) return applica(l);
    applica(l);                                  // intanto le scritte fisse e le date
    fetch(base + 'parole/' + l + '.json').then(function (r) { return r.json(); })
      .then(function (d) { parole[l] = d; if (l === voluta) applica(l); }).catch(function () {});   // solo se è ancora quella scelta
  }
  document.querySelectorAll('[data-lingua]').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lingua');
      try { localStorage.setItem('atlante-lingua', l); } catch (e) {}
      scegli(l);
    });
  });
  scegli(scelta());
})();
