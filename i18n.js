// Lightweight UI localization for Bastet.
// English is the source language: each key below is the English copy shown in
// the markup or produced by app.js/settings.js. A row stores es, fr, de, hi,
// ml translations in that order. Static DOM text/attributes are translated in
// place, while runtime strings use t().

const LANGUAGES = ["en", "es", "fr", "de", "hi", "ml"];
const TRANSLATION_INDEX = { es: 0, fr: 1, de: 2, hi: 3, ml: 4 };

const MESSAGES = {
    "Bastet — Discover something worth watching": ["Bastet — Descubre algo que merece la pena ver", "Bastet — Découvrez quelque chose qui vaut la peine d'être regardé", "Bastet — Entdecke etwas, das sich lohnt", "Bastet — देखने लायक कुछ खोजें", "Bastet — കാണാൻ അർഹമായ എന്തെങ്കിലും കണ്ടെത്തുക"],
    "Bastet — discover something worth watching.": ["Bastet — descubre algo que merece la pena ver.", "Bastet — découvrez quelque chose qui vaut la peine d'être regardé.", "Bastet — entdecke etwas, das sich lohnt.", "Bastet — देखने लायक कुछ खोजें।", "Bastet — കാണാൻ അർഹമായ എന്തെങ്കിലും കണ്ടെത്തുക."],
    "Bastet home": ["Inicio de Bastet", "Accueil de Bastet", "Bastet-Startseite", "Bastet होम", "Bastet ഹോം"],
    "Main navigation": ["Navegación principal", "Navigation principale", "Hauptnavigation", "मुख्य नेविगेशन", "പ്രധാന നാവിഗേഷൻ"],
    "Home": ["Inicio", "Accueil", "Startseite", "होम", "ഹോം"],
    "Search": ["Buscar", "Rechercher", "Suche", "खोजें", "തിരയുക"],
    "Library": ["Biblioteca", "Bibliothèque", "Bibliothek", "लाइब्रेरी", "ലൈബ്രറി"],
    "Settings": ["Ajustes", "Paramètres", "Einstellungen", "सेटिंग्स", "ക്രമീകരണങ്ങൾ"],
    "Profile": ["Perfil", "Profil", "Profil", "प्रोफ़ाइल", "പ്രൊഫൈൽ"],
    "Account menu": ["Menú de la cuenta", "Menu du compte", "Kontomenü", "खाता मेनू", "അക്കൗണ്ട് മെനു"],
    "Loading...": ["Cargando...", "Chargement...", "Wird geladen...", "लोड हो रहा है...", "ലോഡ് ചെയ്യുന്നു..."],
    "Loading…": ["Cargando…", "Chargement…", "Wird geladen…", "लोड हो रहा है…", "ലോഡ് ചെയ്യുന്നു…"],
    "Untitled": ["Sin título", "Sans titre", "Ohne Titel", "शीर्षक रहित", "തലക്കെട്ടില്ലാത്തത്"],
    "Artwork unavailable": ["Imagen no disponible", "Illustration indisponible", "Artwork nicht verfügbar", "कलाकृति उपलब्ध नहीं है", "ചിത്രം ലഭ്യമല്ല"],
    "TV Show": ["Serie de TV", "Série TV", "TV-Serie", "टीवी शो", "ടിവി ഷോ"],
    "Movie": ["Película", "Film", "Film", "फ़िल्म", "സിനിമ"],
    "TV": ["TV", "TV", "TV", "टीवी", "ടിവി"],
    "MOVIE": ["PELÍCULA", "FILM", "FILM", "फ़िल्म", "സിനിമ"],
    "Present": ["Actualidad", "Aujourd'hui", "Heute", "वर्तमान", "ഇപ്പോൾ"],
    "No synopsis is available.": ["No hay sinopsis disponible.", "Aucun synopsis disponible.", "Keine Inhaltsangabe verfügbar.", "कोई सारांश उपलब्ध नहीं है।", "സംഗ്രഹം ലഭ്യമല്ല."],
    "No synopsis available yet.": ["Aún no hay sinopsis disponible.", "Pas encore de synopsis.", "Noch keine Inhaltsangabe verfügbar.", "अभी कोई सारांश उपलब्ध नहीं है।", "സംഗ്രഹം ഇതുവരെ ലഭ്യമല്ല."],
    "Unable to load this featured title.": ["No se pudo cargar este título destacado.", "Impossible de charger ce titre à la une.", "Dieser empfohlene Titel konnte nicht geladen werden.", "यह फ़ीचर्ड शीर्षक लोड नहीं हो सका।", "ഈ ഫീച്ചർ ചെയ്ത ശീർഷകം ലോഡ് ചെയ്യാനായില്ല."],
    "Unable to load Continue Watching titles.": ["No se pudieron cargar los títulos de Seguir viendo.", "Impossible de charger les titres à reprendre.", "Titel für Weiterschauen konnten nicht geladen werden.", "देखना जारी रखें शीर्षक लोड नहीं हो सके।", "കാണുന്നത് തുടരുക ശീർഷകങ്ങൾ ലോഡ് ചെയ്യാനായില്ല."],
    "No Continue Watching titles available.": ["No hay títulos disponibles para Seguir viendo.", "Aucun titre à reprendre disponible.", "Keine Titel zum Weiterschauen verfügbar.", "देखना जारी रखने के लिए कोई शीर्षक उपलब्ध नहीं है।", "കാണുന്നത് തുടരാൻ ശീർഷകങ്ങളൊന്നുമില്ല."],
    "Unable to load trending titles.": ["No se pudieron cargar las tendencias.", "Impossible de charger les tendances.", "Trend-Titel konnten nicht geladen werden.", "ट्रेंडिंग शीर्षक लोड नहीं हो सके।", "ട്രെൻഡിംഗ് ശീർഷകങ്ങൾ ലോഡ് ചെയ്യാനായില്ല."],
    "No trending titles available.": ["No hay tendencias disponibles.", "Aucune tendance disponible.", "Keine Trend-Titel verfügbar.", "कोई ट्रेंडिंग शीर्षक उपलब्ध नहीं है।", "ട്രെൻഡിംഗ് ശീർഷകങ്ങളൊന്നുമില്ല."],
    "Unable to load new streaming titles.": ["No se pudieron cargar los nuevos títulos en streaming.", "Impossible de charger les nouveautés en streaming.", "Neue Streaming-Titel konnten nicht geladen werden.", "स्ट्रीमिंग पर नए शीर्षक लोड नहीं हो सके।", "സ്ട്രീമിംഗിലെ പുതിയ ശീർഷകങ്ങൾ ലോഡ് ചെയ്യാനായില്ല."],
    "No new streaming titles available.": ["No hay nuevos títulos en streaming disponibles.", "Aucune nouveauté en streaming disponible.", "Keine neuen Streaming-Titel verfügbar.", "स्ट्रीमिंग पर कोई नया शीर्षक उपलब्ध नहीं है।", "സ്ട്രീമിംഗിൽ പുതിയ ശീർഷകങ്ങളൊന്നുമില്ല."],
    "Unable to load titles right now.": ["No se pueden cargar los títulos ahora mismo.", "Impossible de charger les titres pour le moment.", "Titel können gerade nicht geladen werden.", "अभी शीर्षक लोड नहीं हो सके।", "ഇപ്പോൾ ശീർഷകങ്ങൾ ലോഡ് ചെയ്യാനായില്ല."],
    "Unable to search right now. Try again.": ["No se puede buscar ahora mismo. Inténtalo de nuevo.", "Impossible de rechercher pour le moment. Réessayez.", "Suche gerade nicht möglich. Versuche es erneut.", "अभी खोज नहीं हो सकी। फिर से कोशिश करें।", "ഇപ്പോൾ തിരയാനായില്ല. വീണ്ടും ശ്രമിക്കുക."],
    "Unable to reach TMDB right now.": ["No se puede conectar con TMDB ahora mismo.", "Impossible de joindre TMDB pour le moment.", "TMDB ist gerade nicht erreichbar.", "अभी TMDB से संपर्क नहीं हो सका।", "ഇപ്പോൾ TMDB-യുമായി ബന്ധപ്പെടാനായില്ല."],
    "TMDB credentials are missing.": ["Faltan las credenciales de TMDB.", "Les identifiants TMDB sont manquants.", "TMDB-Zugangsdaten fehlen.", "TMDB क्रेडेंशियल मौजूद नहीं हैं।", "TMDB ക്രെഡൻഷ്യലുകൾ ലഭ്യമല്ല."],
    "TMDB returned no spotlight pick this week.": ["TMDB no devolvió ninguna selección destacada esta semana.", "TMDB n'a renvoyé aucune sélection à la une cette semaine.", "TMDB hat diese Woche keinen Spotlight-Tipp geliefert.", "TMDB ने इस हफ़्ते कोई स्पॉटलाइट चयन नहीं दिया।", "ഈ ആഴ്ച TMDB സ്പോട്ട്ലൈറ്റ് തിരഞ്ഞെടുപ്പ് നൽകിയില്ല."],
    "Spotlight unavailable": ["Destacado no disponible", "Sélection à la une indisponible", "Spotlight nicht verfügbar", "स्पॉटलाइट उपलब्ध नहीं है", "സ്പോട്ട്ലൈറ്റ് ലഭ്യമല്ല"],
    "Type above to search TMDB.": ["Escribe arriba para buscar en TMDB.", "Saisissez votre recherche ci-dessus pour chercher sur TMDB.", "Gib oben einen Suchbegriff für TMDB ein.", "TMDB में खोजने के लिए ऊपर लिखें।", "TMDB-യിൽ തിരയാൻ മുകളിൽ എഴുതുക."],
    "Searching for “{query}”…": ["Buscando “{query}”…", "Recherche de « {query} »…", "Suche nach „{query}“…", "“{query}” खोजा जा रहा है…", "“{query}” തിരയുന്നു…"],
    "No results for “{query}”.": ["No hay resultados para “{query}”.", "Aucun résultat pour « {query} ».", "Keine Ergebnisse für „{query}“.", "“{query}” के लिए कोई परिणाम नहीं।", "“{query}” എന്നതിന് ഫലങ്ങളില്ല."],
    "Showing {shown} of {total} results for “{query}”.": ["Mostrando {shown} de {total} resultados para “{query}”.", "Affichage de {shown} sur {total} résultats pour « {query} ».", "{shown} von {total} Ergebnissen für „{query}“.", "“{query}” के लिए {total} में से {shown} परिणाम दिख रहे हैं।", "“{query}” എന്നതിനായുള്ള {total} ഫലങ്ങളിൽ {shown} കാണിക്കുന്നു."],
    "1 title": ["1 título", "1 titre", "1 Titel", "1 शीर्षक", "1 ശീർഷകം"],
    "{count} titles": ["{count} títulos", "{count} titres", "{count} Titel", "{count} शीर्षक", "{count} ശീർഷകങ്ങൾ"],
    "Show {title}": ["Mostrar {title}", "Afficher {title}", "{title} anzeigen", "{title} दिखाएँ", "{title} കാണിക്കുക"],
    "Featured item {index}": ["Elemento destacado {index}", "Élément à la une {index}", "Empfohlenes Element {index}", "फ़ीचर्ड आइटम {index}", "ഫീച്ചർ ചെയ്ത ഇനം {index}"],
    "{title} poster": ["Póster de {title}", "Affiche de {title}", "{title} Poster", "{title} पोस्टर", "{title} പോസ്റ്റർ"],
    "{title} backdrop": ["Imagen de fondo de {title}", "Image de fond de {title}", "{title} Hintergrundbild", "{title} बैकड्रॉप", "{title} ബാക്ക്ഡ്രോപ്പ്"],
    "{title} logo": ["Logotipo de {title}", "Logo de {title}", "{title} Logo", "{title} लोगो", "{title} ലോഗോ"],
    "Airs today": ["Se emite hoy", "Diffusé aujourd'hui", "Läuft heute", "आज प्रसारित होगा", "ഇന്ന് സംപ്രേക്ഷണം ചെയ്യും"],
    "Airs tomorrow": ["Se emite mañana", "Diffusé demain", "Läuft morgen", "कल प्रसारित होगा", "നാളെ സംപ്രേക്ഷണം ചെയ്യും"],
    "Airs in {days} days": ["Se emite en {days} días", "Diffusé dans {days} jours", "Läuft in {days} Tagen", "{days} दिनों में प्रसारित होगा", "{days} ദിവസത്തിൽ സംപ്രേക്ഷണം ചെയ്യും"],
    "{minutes}m": ["{minutes} min", "{minutes} min", "{minutes} Min.", "{minutes} मिनट", "{minutes} മിനിറ്റ്"],
    "{hours}h": ["{hours} h", "{hours} h", "{hours} Std.", "{hours} घंटे", "{hours} മണിക്കൂർ"],
    "{hours}h {minutes}m": ["{hours} h {minutes} min", "{hours} h {minutes} min", "{hours} Std. {minutes} Min.", "{hours} घंटे {minutes} मिनट", "{hours} മണിക്കൂർ {minutes} മിനിറ്റ്"],
    "{time} left": ["Quedan {time}", "{time} restantes", "Noch {time}", "{time} बाकी", "{time} ബാക്കി"],
    "FEATURED PICK • {year} • {mood}": ["ELECCIÓN DESTACADA • {year} • {mood}", "SÉLECTION À LA UNE • {year} • {mood}", "EMPFOHLENE WAHL • {year} • {mood}", "फ़ीचर्ड चयन • {year} • {mood}", "ഫീച്ചർ ചെയ്ത തിരഞ്ഞെടുപ്പ് • {year} • {mood}"],
    "Lightened to {color} so it stays readable on dark surfaces.": ["Aclarado a {color} para que siga siendo legible sobre fondos oscuros.", "Éclairci en {color} pour rester lisible sur les surfaces sombres.", "Auf {color} aufgehellt, damit es auf dunklen Flächen lesbar bleibt.", "{color} तक हल्का किया गया ताकि यह गहरी सतहों पर पढ़ा जा सके।", "ഇരുണ്ട പ്രതലങ്ങളിൽ വായിക്കാനാകാൻ {color} ആയി ലഘൂകരിച്ചു."],
    "Use {color}": ["Usar {color}", "Utiliser {color}", "{color} verwenden", "{color} का उपयोग करें", "{color} ഉപയോഗിക്കുക"],
    "Preferences could not be saved in this browser. Check that local storage is available.": ["No se pudieron guardar las preferencias en este navegador. Comprueba que el almacenamiento local esté disponible.", "Impossible d'enregistrer les préférences dans ce navigateur. Vérifiez que le stockage local est disponible.", "Die Einstellungen konnten in diesem Browser nicht gespeichert werden. Prüfe, ob lokaler Speicher verfügbar ist.", "इस ब्राउज़र में प्राथमिकताएँ सहेजी नहीं जा सकीं। जाँचें कि स्थानीय संग्रहण उपलब्ध है।", "ഈ ബ്രൗസറിൽ മുൻഗണനകൾ സംരക്ഷിക്കാനായില്ല. ലോക്കൽ സ്റ്റോറേജ് ലഭ്യമാണെന്ന് പരിശോധിക്കുക."],
    "Preferences saved on this device.": ["Preferencias guardadas en este dispositivo.", "Préférences enregistrées sur cet appareil.", "Einstellungen auf diesem Gerät gespeichert.", "प्राथमिकताएँ इस डिवाइस पर सहेजी गईं।", "മുൻഗണനകൾ ഈ ഉപകരണത്തിൽ സംരക്ഷിച്ചു."],
    "Defaults restored. Select Save changes to keep them.": ["Valores predeterminados restaurados. Selecciona Guardar cambios para conservarlos.", "Valeurs par défaut restaurées. Sélectionnez Enregistrer les modifications pour les conserver.", "Standardwerte wiederhergestellt. Wähle Änderungen speichern, um sie zu behalten.", "डिफ़ॉल्ट बहाल हो गए। इन्हें रखने के लिए परिवर्तन सहेजें चुनें।", "സ്വതവേയുള്ള മൂല്യങ്ങൾ പുനഃസ്ഥാപിച്ചു. നിലനിർത്താൻ മാറ്റങ്ങൾ സംരക്ഷിക്കുക തിരഞ്ഞെടുക്കുക."],
    "Hey there :)": ["Hola :)", "Coucou :)", "Hallo :)", "नमस्ते :)", "ഹായ് :)"],
    "Loading synopsis...": ["Cargando sinopsis...", "Chargement du synopsis...", "Inhaltsangabe wird geladen...", "सारांश लोड हो रहा है...", "സംഗ്രഹം ലോഡ് ചെയ്യുന്നു..."],
    "More Info": ["Más información", "Plus d'infos", "Mehr Infos", "अधिक जानकारी", "കൂടുതൽ വിവരങ്ങൾ"],
    "Watchlist": ["Mi lista", "Ma liste", "Merkliste", "वॉचलिस्ट", "വാച്ച്ലിസ്റ്റ്"],
    "In Watchlist": ["En Mi lista", "Dans Ma liste", "In der Merkliste", "वॉचलिस्ट में है", "വാച്ച്ലിസ്റ്റിൽ ഉണ്ട്"],
    "Add to watchlist: {title}": ["Añadir a Mi lista: {title}", "Ajouter à Ma liste : {title}", "Zu Merkliste hinzufügen: {title}", "वॉचलिस्ट में जोड़ें: {title}", "വാച്ച്ലിസ്റ്റിൽ ചേർക്കുക: {title}"],
    "Remove from watchlist: {title}": ["Quitar de Mi lista: {title}", "Retirer de Ma liste : {title}", "Von Merkliste entfernen: {title}", "वॉचलिस्ट से हटाएँ: {title}", "വാച്ച്ലിസ്റ്റിൽ നിന്ന് നീക്കുക: {title}"],
    "Add to watchlist": ["Añadir a Mi lista", "Ajouter à Ma liste", "Zu Merkliste hinzufügen", "वॉचलिस्ट में जोड़ें", "വാച്ച്ലിസ്റ്റിൽ ചേർക്കുക"],
    "Remove from watchlist": ["Quitar de Mi lista", "Retirer de Ma liste", "Von Merkliste entfernen", "वॉचलिस्ट से हटाएँ", "വാച്ച്ലിസ്റ്റിൽ നിന്ന് നീക്കുക"],
    "Add {title} to watchlist": ["Añadir {title} a Mi lista", "Ajouter {title} à Ma liste", "{title} zu Merkliste hinzufügen", "{title} को वॉचलिस्ट में जोड़ें", "{title} വാച്ച്ലിസ്റ്റിൽ ചേർക്കുക"],
    "Remove {title} from watchlist": ["Quitar {title} de Mi lista", "Retirer {title} de Ma liste", "{title} von Merkliste entfernen", "{title} को वॉचलिस्ट से हटाएँ", "{title} വാച്ച്ലിസ്റ്റിൽ നിന്ന് നീക്കുക"],
    "{title} added to your watchlist.": ["{title} se añadió a tu lista.", "{title} a été ajouté à votre liste.", "{title} wurde zu deiner Merkliste hinzugefügt.", "{title} आपकी वॉचलिस्ट में जोड़ दिया गया।", "{title} നിങ്ങളുടെ വാച്ച്ലിസ്റ്റിൽ ചേർത്തു."],
    "{title} removed from your watchlist.": ["{title} se quitó de tu lista.", "{title} a été retiré de votre liste.", "{title} wurde von deiner Merkliste entfernt.", "{title} आपकी वॉचलिस्ट से हटा दिया गया।", "{title} നിങ്ങളുടെ വാച്ച്ലിസ്റ്റിൽ നിന്ന് നീക്കി."],
    "{title} is updated for this tab only; browser storage is unavailable.": ["{title} se actualizó solo en esta pestaña; el almacenamiento del navegador no está disponible.", "{title} est mis à jour pour cet onglet uniquement ; le stockage du navigateur est indisponible.", "{title} wird nur für diesen Tab aktualisiert; Browserspeicher ist nicht verfügbar.", "{title} केवल इस टैब के लिए अपडेट किया गया; ब्राउज़र संग्रहण उपलब्ध नहीं है।", "{title} ഈ ടാബിൽ മാത്രം അപ്ഡേറ്റ് ചെയ്തു; ബ്രൗസർ സ്റ്റോറേജ് ലഭ്യമല്ല."],
    "This title could not be updated in your watchlist.": ["No se pudo actualizar este título en tu lista.", "Ce titre n'a pas pu être mis à jour dans votre liste.", "Dieser Titel konnte in deiner Merkliste nicht aktualisiert werden.", "यह शीर्षक आपकी वॉचलिस्ट में अपडेट नहीं हो सका।", "ഈ ശീർഷകം നിങ്ങളുടെ വാച്ച്ലിസ്റ്റിൽ അപ്ഡേറ്റ് ചെയ്യാനായില്ല."],
    "Library collections": ["Colecciones de la biblioteca", "Collections de la bibliothèque", "Bibliothekssammlungen", "लाइब्रेरी संग्रह", "ലൈബ്രറി ശേഖരങ്ങൾ"],
    "History": ["Historial", "Historique", "Verlauf", "इतिहास", "ചരിത്രം"],
    "Clear history": ["Borrar historial", "Effacer l'historique", "Verlauf löschen", "इतिहास साफ़ करें", "ചരിത്രം മായ്ക്കുക"],
    "Nothing saved yet": ["Aún no hay nada guardado", "Rien d'enregistré pour l'instant", "Noch nichts gespeichert", "अभी कुछ सहेजा नहीं गया", "ഇതുവരെ ഒന്നും സംരക്ഷിച്ചിട്ടില്ല"],
    "Save a movie or series with the heart button and it will be waiting here.": ["Guarda una película o serie con el botón del corazón y aparecerá aquí.", "Enregistrez un film ou une série avec le bouton cœur et il vous attendra ici.", "Speichere einen Film oder eine Serie mit der Herz-Schaltfläche, und er wartet hier auf dich.", "किसी फ़िल्म या सीरीज़ को दिल के बटन से सहेजें, वह यहाँ मिलेगी।", "ഹൃദയ ബട്ടൺ ഉപയോഗിച്ച് ഒരു സിനിമയോ സീരീസോ സംരക്ഷിക്കുക; അത് ഇവിടെ കാണാം."],
    "Explore titles": ["Explorar títulos", "Explorer les titres", "Titel entdecken", "शीर्षक देखें", "ശീർഷകങ്ങൾ കണ്ടെത്തുക"],
    "No viewing history": ["Sin historial de visualización", "Aucun historique de visionnage", "Kein Sehverlauf", "कोई देखने का इतिहास नहीं", "കാഴ്ചാ ചരിത്രമില്ല"],
    "Your recent viewing activity will appear here when playback history is available.": ["Tu actividad de visualización reciente aparecerá aquí cuando haya historial de reproducción.", "Votre activité de visionnage récente apparaîtra ici lorsque l'historique de lecture sera disponible.", "Deine letzten Sehaktivitäten erscheinen hier, sobald der Wiedergabeverlauf verfügbar ist.", "जब प्लेबैक इतिहास उपलब्ध होगा, आपकी हाल की देखने की गतिविधि यहाँ दिखाई देगी।", "പ്ലേബാക്ക് ചരിത്രം ലഭ്യമാകുമ്പോൾ നിങ്ങളുടെ സമീപകാല കാഴ്ചാ പ്രവർത്തനം ഇവിടെ വരും."],
    "Viewed {date}": ["Visto el {date}", "Vu le {date}", "Angesehen am {date}", "{date} को देखा गया", "{date}-ന് കണ്ടത്"],
    "Viewing history could not be cleared.": ["No se pudo borrar el historial de visualización.", "L'historique de visionnage n'a pas pu être effacé.", "Der Sehverlauf konnte nicht gelöscht werden.", "देखने का इतिहास साफ़ नहीं किया जा सका।", "കാഴ്ചാ ചരിത്രം മായ്ക്കാനായില്ല."],
    "Viewing history cleared.": ["Historial de visualización borrado.", "Historique de visionnage effacé.", "Sehverlauf gelöscht.", "देखने का इतिहास साफ़ कर दिया गया।", "കാഴ്ചാ ചരിത്രം മായ്ച്ചു."],
    "Viewing history cleared for this tab only; browser storage is unavailable.": ["Historial de visualización borrado solo en esta pestaña; el almacenamiento del navegador no está disponible.", "Historique de visionnage effacé pour cet onglet uniquement ; le stockage du navigateur est indisponible.", "Sehverlauf nur für diesen Tab gelöscht; Browserspeicher ist nicht verfügbar.", "देखने का इतिहास केवल इस टैब के लिए साफ़ किया गया; ब्राउज़र संग्रहण उपलब्ध नहीं है।", "കാഴ്ചാ ചരിത്രം ഈ ടാബിൽ മാത്രം മായ്ച്ചു; ബ്രൗസർ സ്റ്റോറേജ് ലഭ്യമല്ല."],
    "The featured title is still loading.": ["El título destacado aún se está cargando.", "Le titre à la une est encore en cours de chargement.", "Der empfohlene Titel wird noch geladen.", "फ़ीचर्ड शीर्षक अभी लोड हो रहा है।", "ഫീച്ചർ ചെയ്ത ശീർഷകം ഇപ്പോഴും ലോഡ് ചെയ്യുന്നു."],
    "Featured movie controls": ["Controles de la película destacada", "Commandes du film à la une", "Steuerung des empfohlenen Films", "फ़ीचर्ड फ़िल्म नियंत्रण", "ഫീച്ചർ ചെയ്ത സിനിമാ നിയന്ത്രണങ്ങൾ"],
    "Previous featured movie": ["Película destacada anterior", "Film à la une précédent", "Vorheriger empfohlener Film", "पिछली फ़ीचर्ड फ़िल्म", "മുമ്പത്തെ ഫീച്ചർ സിനിമ"],
    "Choose featured movie": ["Elegir película destacada", "Choisir le film à la une", "Empfohlenen Film auswählen", "फ़ीचर्ड फ़िल्म चुनें", "ഫീച്ചർ സിനിമ തിരഞ്ഞെടുക്കുക"],
    "Next featured movie": ["Siguiente película destacada", "Film à la une suivant", "Nächster empfohlener Film", "अगली फ़ीचर्ड फ़िल्म", "അടുത്ത ഫീച്ചർ സിനിമ"],
    "Scroll Continue Watching left": ["Desplazar Seguir viendo a la izquierda", "Faire défiler Reprendre vers la gauche", "Weiterschauen nach links scrollen", "देखना जारी रखें को बाएँ स्क्रॉल करें", "കാണുന്നത് തുടരുക ഇടത്തേക്ക് സ്ക്രോൾ ചെയ്യുക"],
    "Scroll Continue Watching right": ["Desplazar Seguir viendo a la derecha", "Faire défiler Reprendre vers la droite", "Weiterschauen nach rechts scrollen", "देखना जारी रखें को दाएँ स्क्रॉल करें", "കാണുന്നത് തുടരുക വലത്തേക്ക് സ്ക്രോൾ ചെയ്യുക"],
    "Scroll Trending Now left": ["Desplazar Tendencias a la izquierda", "Faire défiler Tendances vers la gauche", "Im Trend nach links scrollen", "अभी ट्रेंडिंग को बाएँ स्क्रॉल करें", "ഇപ്പോൾ ട്രെൻഡിംഗ് ഇടത്തേക്ക് സ്ക്രോൾ ചെയ്യുക"],
    "Scroll Trending Now right": ["Desplazar Tendencias a la derecha", "Faire défiler Tendances vers la droite", "Im Trend nach rechts scrollen", "अभी ट्रेंडिंग को दाएँ स्क्रॉल करें", "ഇപ്പോൾ ട്രെൻഡിംഗ് വലത്തേക്ക് സ്ക്രോൾ ചെയ്യുക"],
    "Scroll New on Streaming left": ["Desplazar Nuevo en streaming a la izquierda", "Faire défiler Nouveautés en streaming vers la gauche", "Neu im Streaming nach links scrollen", "स्ट्रीमिंग पर नया को बाएँ स्क्रॉल करें", "സ്ട്രീമിംഗിൽ പുതിയത് ഇടത്തേക്ക് സ്ക്രോൾ ചെയ്യുക"],
    "Scroll New on Streaming right": ["Desplazar Nuevo en streaming a la derecha", "Faire défiler Nouveautés en streaming vers la droite", "Neu im Streaming nach rechts scrollen", "स्ट्रीमिंग पर नया को दाएँ स्क्रॉल करें", "സ്ട്രീമിംഗിൽ പുതിയത് വലത്തേക്ക് സ്ക്രോൾ ചെയ്യുക"],
    "Continue Watching": ["Seguir viendo", "Reprendre", "Weiterschauen", "देखना जारी रखें", "കാണുന്നത് തുടരുക"],
    "Movie cards will appear here.": ["Las tarjetas de películas aparecerán aquí.", "Les fiches de films apparaîtront ici.", "Filmkarten erscheinen hier.", "फ़िल्म कार्ड यहाँ दिखाई देंगे।", "സിനിമ കാർഡുകൾ ഇവിടെ വരും."],
    "Trending Now": ["Tendencias", "Tendances", "Im Trend", "अभी ट्रेंडिंग", "ഇപ്പോൾ ട്രെൻഡിംഗ്"],
    "Trending movie cards will appear here.": ["Las tarjetas de tendencias aparecerán aquí.", "Les fiches tendances apparaîtront ici.", "Trend-Karten erscheinen hier.", "ट्रेंडिंग फ़िल्म कार्ड यहाँ दिखाई देंगे।", "ട്രെൻഡിംഗ് സിനിമ കാർഡുകൾ ഇവിടെ വരും."],
    "New on Streaming": ["Nuevo en streaming", "Nouveautés en streaming", "Neu im Streaming", "स्ट्रीमिंग पर नया", "സ്ട്രീമിംഗിൽ പുതിയത്"],
    "New streaming movie cards will appear here.": ["Las nuevas tarjetas de streaming aparecerán aquí.", "Les nouvelles fiches streaming apparaîtront ici.", "Neue Streaming-Karten erscheinen hier.", "स्ट्रीमिंग की नई फ़िल्म कार्ड यहाँ दिखाई देंगी।", "പുതിയ സ്ട്രീമിംഗ് സിനിമ കാർഡുകൾ ഇവിടെ വരും."],
    "FIND SOMETHING TO WATCH": ["ENCUENTRA QUÉ VER", "TROUVEZ QUOI REGARDER", "FINDE, WAS DU ANSEHEN KANNST", "देखने के लिए कुछ खोजें", "കാണാൻ എന്തെങ്കിലും കണ്ടെത്തുക"],
    "Search movies and television series.": ["Busca películas y series de televisión.", "Recherchez des films et des séries.", "Filme und Serien suchen.", "फ़िल्में और टीवी सीरीज़ खोजें।", "സിനിമകളും ടിവി സീരീസുകളും തിരയുക."],
    "Search movies and TV shows": ["Buscar películas y series de TV", "Rechercher des films et séries TV", "Filme und TV-Serien suchen", "फ़िल्में और टीवी शो खोजें", "സിനിമകളും ടിവി ഷോകളും തിരയുക"],
    "Titles, shows, people…": ["Títulos, series, personas…", "Titres, séries, personnes…", "Titel, Serien, Personen…", "शीर्षक, शो, लोग…", "ശീർഷകങ്ങൾ, ഷോകൾ, ആളുകൾ…"],
    "Clear search": ["Borrar búsqueda", "Effacer la recherche", "Suche löschen", "खोज साफ़ करें", "തിരയൽ മായ്ക്കുക"],
    "THE WEEK'S SPOTLIGHT": ["EL DESTACADO DE LA SEMANA", "LE COUP DE CŒUR DE LA SEMAINE", "DER SPOTLIGHT DER WOCHE", "इस हफ़्ते का स्पॉटलाइट", "ഈ ആഴ്ചയിലെ സ്പോട്ട്ലൈറ്റ്"],
    "FEATURED PICK": ["ELECCIÓN DESTACADA", "SÉLECTION À LA UNE", "EMPFOHLENE WAHL", "फ़ीचर्ड चयन", "ഫീച്ചർ ചെയ്ത തിരഞ്ഞെടുപ്പ്"],
    "Loading spotlight…": ["Cargando destacado…", "Chargement de la sélection…", "Spotlight wird geladen…", "स्पॉटलाइट लोड हो रहा है…", "സ്പോട്ട്ലൈറ്റ് ലോഡ് ചെയ്യുന്നു…"],
    "Fetching this week's pick from TMDB.": ["Obteniendo la selección de esta semana de TMDB.", "Récupération de la sélection de la semaine sur TMDB.", "Der Tipp der Woche wird von TMDB geladen.", "TMDB से इस हफ़्ते का चयन लाया जा रहा है।", "ഈ ആഴ്ചയിലെ തിരഞ്ഞെടുപ്പ് TMDB-യിൽ നിന്ന് എടുക്കുന്നു."],
    "Explore the collection": ["Explorar la colección", "Explorer la collection", "Sammlung entdecken", "संग्रह देखें", "ശേഖരം പര്യവേക്ഷണം ചെയ്യുക"],
    "Find your next watch": ["Encuentra tu próxima película o serie", "Trouvez votre prochaine découverte", "Finde deinen nächsten Film", "अपनी अगली पसंद खोजें", "നിങ്ങളുടെ അടുത്തത് കണ്ടെത്തുക"],
    "A hand-picked universe of films and series.": ["Un universo de películas y series seleccionadas.", "Un univers de films et de séries sélectionnés à la main.", "Ein handverlesenes Universum aus Filmen und Serien.", "फ़िल्मों और सीरीज़ों का चुनिंदा संसार।", "സിനിമകളുടെയും സീരീസുകളുടെയും തിരഞ്ഞെടുത്ത ലോകം."],
    "Everything": ["Todo", "Tout", "Alles", "सभी", "എല്ലാം"],
    "Movies": ["Películas", "Films", "Filme", "फ़िल्में", "സിനിമകൾ"],
    "TV shows": ["Series de TV", "Séries TV", "TV-Serien", "टीवी शो", "ടിവി ഷോകൾ"],
    "Choose genre": ["Elegir género", "Choisir un genre", "Genre wählen", "शैली चुनें", "വിഭാഗം തിരഞ്ഞെടുക്കുക"],
    "All genres": ["Todos los géneros", "Tous les genres", "Alle Genres", "सभी शैलियाँ", "എല്ലാ വിഭാഗങ്ങളും"],
    "Discover": ["Descubrir", "Découvrir", "Entdecken", "खोजें", "കണ്ടെത്തുക"],
    "Sort through movies and series": ["Explora películas y series", "Parcourez films et séries", "Filme und Serien durchstöbern", "फ़िल्में और सीरीज़ ब्राउज़ करें", "സിനിമകളും സീരീസുകളും പരിശോധിക്കുക"],
    "Choose language": ["Elegir idioma", "Choisir la langue", "Sprache wählen", "भाषा चुनें", "ഭാഷ തിരഞ്ഞെടുക്കുക"],
    "All languages": ["Todos los idiomas", "Toutes les langues", "Alle Sprachen", "सभी भाषाएँ", "എല്ലാ ഭാഷകളും"],
    "English": ["Inglés", "Anglais", "Englisch", "अंग्रेज़ी", "ഇംഗ്ലീഷ്"],
    "Spanish": ["Español", "Espagnol", "Spanisch", "स्पेनिश", "സ്പാനിഷ്"],
    "French": ["Francés", "Français", "Französisch", "फ़्रेंच", "ഫ്രഞ്ച്"],
    "German": ["Alemán", "Allemand", "Deutsch", "जर्मन", "ജർമ്മൻ"],
    "Hindi": ["Hindi", "Hindi", "Hindi", "हिन्दी", "ഹിന്ദി"],
    "Malayalam": ["Malayalam", "Malayalam", "Malayalam", "मलयालम", "മലയാളം"],
    "Japanese": ["Japonés", "Japonais", "Japanisch", "जापानी", "ജാപ്പനീസ്"],
    "Korean": ["Coreano", "Coréen", "Koreanisch", "कोरियाई", "കൊറിയൻ"],
    "Chinese": ["Chino", "Chinois", "Chinesisch", "चीनी", "ചൈനീസ്"],
    "Italian": ["Italiano", "Italien", "Italienisch", "इतालवी", "ഇറ്റാലിയൻ"],
    "Portuguese": ["Portugués", "Portugais", "Portugiesisch", "पुर्तगाली", "പോർച്ചുഗീസ്"],
    "Arabic": ["Árabe", "Arabe", "Arabisch", "अरबी", "അറബിക്"],
    "Try another language or genre, or switch your filters to discover something new.": ["Prueba otro idioma o género, o cambia los filtros para descubrir algo nuevo.", "Essayez une autre langue ou un autre genre, ou modifiez vos filtres pour découvrir autre chose.", "Probiere eine andere Sprache oder ein anderes Genre oder ändere die Filter, um Neues zu entdecken.", "कोई दूसरी भाषा या शैली आज़माएँ, या कुछ नया खोजने के लिए फ़िल्टर बदलें।", "മറ്റൊരു ഭാഷയോ വിഭാഗമോ ശ്രമിക്കുക, അല്ലെങ്കിൽ പുതിയത് കണ്ടെത്താൻ ഫിൽട്ടറുകൾ മാറ്റുക."],
    "Action": ["Acción", "Action", "Action", "एक्शन", "ആക്ഷൻ"],
    "Adventure": ["Aventura", "Aventure", "Abenteuer", "एडवेंचर", "സാഹസികം"],
    "Animation": ["Animación", "Animation", "Animation", "एनिमेशन", "ആനിമേഷൻ"],
    "Comedy": ["Comedia", "Comédie", "Komödie", "कॉमेडी", "കോമഡി"],
    "Drama": ["Drama", "Drame", "Drama", "ड्रामा", "ഡ്രാമ"],
    "Fantasy": ["Fantasía", "Fantastique", "Fantasy", "फ़ैंटेसी", "ഫാന്റസി"],
    "Mystery": ["Misterio", "Mystère", "Mystery", "मिस्ट्री", "മിസ്റ്ററി"],
    "Sci-Fi": ["Ciencia ficción", "Science-fiction", "Science-Fiction", "साइंस-फ़िक्शन", "സയൻസ് ഫിക്ഷൻ"],
    "Thriller": ["Suspense", "Thriller", "Thriller", "थ्रिलर", "ത്രില്ലർ"],
    "Title filters": ["Filtros de títulos", "Filtres de titres", "Titelfilter", "शीर्षक फ़िल्टर", "ശീർഷക ഫിൽട്ടറുകൾ"],
    "Content type": ["Tipo de contenido", "Type de contenu", "Inhaltstyp", "सामग्री प्रकार", "ഉള്ളടക്ക തരം"],
    "No titles in this orbit. Yet.": ["Aún no hay títulos en esta órbita.", "Aucun titre dans cette orbite pour l'instant.", "Noch keine Titel in dieser Umlaufbahn.", "इस कक्षा में अभी कोई शीर्षक नहीं।", "ഈ ഭ്രമണപഥത്തിൽ ഇപ്പോൾ ശീർഷകങ്ങളൊന്നുമില്ല."],
    "Try another genre or switch your filters to discover something new.": ["Prueba otro género o cambia los filtros para descubrir algo nuevo.", "Essayez un autre genre ou modifiez vos filtres pour découvrir autre chose.", "Probiere ein anderes Genre oder ändere die Filter, um Neues zu entdecken.", "कोई दूसरी शैली आज़माएँ या कुछ नया खोजने के लिए फ़िल्टर बदलें।", "മറ്റൊരു വിഭാഗം ശ്രമിക്കുകയോ പുതിയത് കണ്ടെത്താൻ ഫിൽട്ടറുകൾ മാറ്റുകയോ ചെയ്യുക."],
    "Reset filters": ["Restablecer filtros", "Réinitialiser les filtres", "Filter zurücksetzen", "फ़िल्टर रीसेट करें", "ഫിൽട്ടറുകൾ പുനഃസജ്ജമാക്കുക"],
    "YOUR COLLECTION": ["TU COLECCIÓN", "VOTRE COLLECTION", "DEINE SAMMLUNG", "आपका संग्रह", "നിങ്ങളുടെ ശേഖരം"],
    "My Library": ["Mi biblioteca", "Ma bibliothèque", "Meine Bibliothek", "मेरी लाइब्रेरी", "എന്റെ ലൈബ്രറി"],
    "Your saved titles will appear here.": ["Tus títulos guardados aparecerán aquí.", "Vos titres enregistrés apparaîtront ici.", "Deine gespeicherten Titel erscheinen hier.", "आपके सहेजे गए शीर्षक यहाँ दिखाई देंगे।", "നിങ്ങൾ സംരക്ഷിച്ച ശീർഷകങ്ങൾ ഇവിടെ വരും."],
    "PERSONALIZE BASTET": ["PERSONALIZA BASTET", "PERSONNALISEZ BASTET", "BASTET PERSONALISIEREN", "Bastet को निजीकृत करें", "Bastet ഇഷ്ടാനുസൃതമാക്കുക"],
    "Adjust your preferences for appearance, playback, language, and more.": ["Ajusta tus preferencias de apariencia, reproducción, idioma y más.", "Ajustez vos préférences d'apparence, de lecture, de langue et plus encore.", "Passe deine Einstellungen für Darstellung, Wiedergabe, Sprache und mehr an.", "रूप-रंग, प्लेबैक, भाषा और अन्य प्राथमिकताएँ समायोजित करें।", "രൂപം, പ്ലേബാക്ക്, ഭാഷ തുടങ്ങിയ മുൻഗണനകൾ ക്രമീകരിക്കുക."],
    "Appearance": ["Apariencia", "Apparence", "Darstellung", "रूप-रंग", "രൂപം"],
    "Choose an accent color for Bastet.": ["Elige un color de acento para Bastet.", "Choisissez une couleur d'accent pour Bastet.", "Wähle eine Akzentfarbe für Bastet.", "Bastet के लिए एक एक्सेंट रंग चुनें।", "Bastet-നായി ഒരു ആക്സന്റ് നിറം തിരഞ്ഞെടുക്കുക."],
    "Theme color": ["Color del tema", "Couleur du thème", "Themenfarbe", "थीम रंग", "തീം നിറം"],
    "Custom": ["Personalizado", "Personnalisé", "Benutzerdefiniert", "कस्टम", "ഇഷ്ടാനുസൃതം"],
    "White": ["Blanco", "Blanc", "Weiß", "सफ़ेद", "വെള്ള"],
    "Crimson": ["Carmesí", "Cramoisi", "Karmesinrot", "क्रिमसन", "ക്രിംസൺ"],
    "Ocean": ["Océano", "Océan", "Ozean", "ओशन", "ഓഷ്യൻ"],
    "Violet": ["Violeta", "Violet", "Violett", "वायलेट", "വയലറ്റ്"],
    "Emerald": ["Esmeralda", "Émeraude", "Smaragd", "एमराल्ड", "എമറാൾഡ്"],
    "Amber": ["Ámbar", "Ambre", "Bernstein", "एम्बर", "ആംബർ"],
    "Rose": ["Rosa", "Rose", "Rosé", "रोज़", "റോസ്"],
    "Playback": ["Reproducción", "Lecture", "Wiedergabe", "प्लेबैक", "പ്ലേബാക്ക്"],
    "Your viewing, your rules.": ["Tu forma de ver, tus reglas.", "Votre visionnage, vos règles.", "Dein Sehvergnügen, deine Regeln.", "आपकी देखने की शैली, आपके नियम।", "നിങ്ങളുടെ കാഴ്ച, നിങ്ങളുടെ നിയമങ്ങൾ."],
    "Autoplay next episode": ["Reproducir automáticamente el siguiente episodio", "Lire automatiquement l'épisode suivant", "Nächste Folge automatisch abspielen", "अगला एपिसोड अपने आप चलाएँ", "അടുത്ത എപ്പിസോഡ് സ്വയം പ്ലേ ചെയ്യുക"],
    "Continue to the next episode automatically.": ["Continúa automáticamente con el siguiente episodio.", "Passez automatiquement à l'épisode suivant.", "Wechsle automatisch zur nächsten Folge.", "अगले एपिसोड पर अपने आप जाएँ।", "അടുത്ത എപ്പിസോഡിലേക്ക് സ്വയം പോകുക."],
    "Autoplay previews": ["Reproducir avances automáticamente", "Lire les aperçus automatiquement", "Vorschauen automatisch abspielen", "प्रीव्यू अपने आप चलाएँ", "പ്രിവ്യൂകൾ സ്വയം പ്ലേ ചെയ്യുക"],
    "Play previews while browsing titles.": ["Reproduce avances mientras exploras títulos.", "Lisez des aperçus en parcourant les titres.", "Spiele Vorschauen beim Durchsuchen von Titeln ab.", "शीर्षक ब्राउज़ करते समय प्रीव्यू चलाएँ।", "ശീർഷകങ്ങൾ ബ്രൗസ് ചെയ്യുമ്പോൾ പ്രിവ്യൂകൾ പ്ലേ ചെയ്യുക."],
    "Remember playback position": ["Recordar la posición de reproducción", "Mémoriser la position de lecture", "Wiedergabeposition merken", "प्लेबैक स्थिति याद रखें", "പ്ലേബാക്ക് സ്ഥാനം ഓർക്കുക"],
    "Pick up where you left off on any device.": ["Continúa donde lo dejaste en cualquier dispositivo.", "Reprenez où vous en étiez sur n'importe quel appareil.", "Mach auf jedem Gerät dort weiter, wo du aufgehört hast.", "किसी भी डिवाइस पर जहाँ छोड़ा था वहीं से जारी रखें।", "ഏത് ഉപകരണത്തിലും നിർത്തിയിടത്തുനിന്ന് തുടരുക."],
    "Reduce motion": ["Reducir el movimiento", "Réduire les animations", "Bewegung reduzieren", "गति कम करें", "ചലനം കുറയ്ക്കുക"],
    "Keep interface transitions subtle.": ["Mantén las transiciones de la interfaz discretas.", "Gardez des transitions discrètes.", "Halte Übergänge in der Oberfläche dezent.", "इंटरफ़ेस के ट्रांज़िशन सूक्ष्म रखें।", "ഇന്റർഫേസ് മാറ്റങ്ങൾ സൂക്ഷ്മമായി നിലനിർത്തുക."],
    "Language & subtitles": ["Idioma y subtítulos", "Langue et sous-titres", "Sprache & Untertitel", "भाषा और उपशीर्षक", "ഭാഷയും സബ്ടൈറ്റിലുകളും"],
    "Set your default language options.": ["Configura tus opciones de idioma predeterminadas.", "Définissez vos options de langue par défaut.", "Lege deine Standard-Spracheinstellungen fest.", "अपनी डिफ़ॉल्ट भाषा सेटिंग्स सेट करें।", "നിങ്ങളുടെ സ്വതവേയുള്ള ഭാഷാ ക്രമീകരണങ്ങൾ സജ്ജമാക്കുക."],
    "Display language": ["Idioma de la interfaz", "Langue d'affichage", "Anzeigesprache", "प्रदर्शन भाषा", "പ്രദർശന ഭാഷ"],
    "Preferred audio": ["Audio preferido", "Audio préféré", "Bevorzugter Ton", "पसंदीदा ऑडियो", "ഇഷ്ടപ്പെട്ട ഓഡിയോ"],
    "Original language": ["Idioma original", "Langue originale", "Originalsprache", "मूल भाषा", "യഥാർത്ഥ ഭാഷ"],
    "Subtitles": ["Subtítulos", "Sous-titres", "Untertitel", "उपशीर्षक", "സബ്ടൈറ്റിലുകൾ"],
    "Off by default": ["Desactivados por defecto", "Désactivés par défaut", "Standardmäßig aus", "डिफ़ॉल्ट रूप से बंद", "സ്വതവേ ഓഫ്"],
    "Match audio language": ["Igualar al idioma del audio", "Suivre la langue audio", "Audiodsprache folgen", "ऑडियो भाषा से मिलाएँ", "ഓഡിയോ ഭാഷയുമായി പൊരുത്തപ്പെടുത്തുക"],
    "Caption style": ["Estilo de subtítulos", "Style des sous-titres", "Untertitelstil", "कैप्शन शैली", "ക്യാപ്ഷൻ ശൈലി"],
    "Default": ["Predeterminado", "Par défaut", "Standard", "डिफ़ॉल्ट", "സ്വതവേയുള്ളത്"],
    "Large text": ["Texto grande", "Grand texte", "Großer Text", "बड़ा टेक्स्ट", "വലിയ ടെക്സ്റ്റ്"],
    "High contrast": ["Alto contraste", "Contraste élevé", "Hoher Kontrast", "उच्च कंट्रास्ट", "ഉയർന്ന കോൺട്രാസ്റ്റ്"],
    "Privacy": ["Privacidad", "Confidentialité", "Datenschutz", "गोपनीयता", "സ്വകാര്യത"],
    "Choose what works best for you.": ["Elige lo que mejor te funcione.", "Choisissez ce qui vous convient.", "Wähle, was am besten zu dir passt.", "जो आपके लिए सबसे अच्छा हो वह चुनें।", "നിങ്ങൾക്ക് ഏറ്റവും അനുയോജ്യമായത് തിരഞ്ഞെടുക്കുക."],
    "Personalized recommendations": ["Recomendaciones personalizadas", "Recommandations personnalisées", "Personalisierte Empfehlungen", "व्यक्तिगत सुझाव", "വ്യക്തിഗത ശുപാർശകൾ"],
    "Use viewing activity to improve suggestions.": ["Usa tu actividad de visualización para mejorar las sugerencias.", "Utilisez votre activité de visionnage pour améliorer les suggestions.", "Nutze deine Sehaktivität, um Vorschläge zu verbessern.", "सुझाव बेहतर बनाने के लिए देखने की गतिविधि का उपयोग करें।", "നിർദ്ദേശങ്ങൾ മെച്ചപ്പെടുത്താൻ കാഴ്ചാ പ്രവർത്തനം ഉപയോഗിക്കുക."],
    "Viewing activity": ["Actividad de visualización", "Activité de visionnage", "Sehaktivität", "देखने की गतिविधि", "കാഴ്ചാ പ്രവർത്തനം"],
    "Keep watched titles in your viewing history.": ["Guarda los títulos vistos en tu historial.", "Conservez les titres regardés dans votre historique.", "Behalte angesehene Titel in deinem Verlauf.", "देखे गए शीर्षक अपने इतिहास में रखें।", "കണ്ട ശീർഷകങ്ങൾ നിങ്ങളുടെ ചരിത്രത്തിൽ സൂക്ഷിക്കുക."],
    "Account preferences": ["Preferencias de la cuenta", "Préférences du compte", "Kontoeinstellungen", "खाता प्राथमिकताएँ", "അക്കൗണ്ട് മുൻഗണനകൾ"],
    "Decide what updates reach you.": ["Decide qué novedades quieres recibir.", "Décidez des actualités que vous recevez.", "Entscheide, welche Updates dich erreichen.", "तय करें कि आपको कौन-से अपडेट मिलें।", "ഏത് അപ്ഡേറ്റുകൾ ലഭിക്കണമെന്ന് തീരുമാനിക്കുക."],
    "Product updates": ["Novedades del producto", "Actualités du produit", "Produkt-Updates", "उत्पाद अपडेट", "ഉൽപ്പന്ന അപ്ഡേറ്റുകൾ"],
    "Occasional news about Bastet features.": ["Noticias ocasionales sobre las funciones de Bastet.", "Des nouvelles occasionnelles sur les fonctionnalités de Bastet.", "Gelegentliche Neuigkeiten zu Bastet-Funktionen.", "Bastet सुविधाओं के बारे में कभी-कभार समाचार।", "Bastet സവിശേഷതകളെക്കുറിച്ചുള്ള വിശേഷങ്ങൾ."],
    "Email recommendations": ["Recomendaciones por correo", "Recommandations par e-mail", "E-Mail-Empfehlungen", "ईमेल सुझाव", "ഇമെയിൽ ശുപാർശകൾ"],
    "Get a curated selection of titles by email.": ["Recibe una selección de títulos por correo.", "Recevez une sélection de titres par e-mail.", "Erhalte eine kuratierte Titelauswahl per E-Mail.", "ईमेल से चुनिंदा शीर्षक पाएँ।", "ഇമെയിൽ വഴി തിരഞ്ഞെടുത്ത ശീർഷകങ്ങൾ നേടുക."],
    "Saved locally in this browser — no account sync.": ["Guardado localmente en este navegador — sin sincronización de cuenta.", "Enregistré localement dans ce navigateur — aucune synchronisation de compte.", "Lokal in diesem Browser gespeichert — keine Kontosynchronisierung.", "इस ब्राउज़र में स्थानीय रूप से सहेजा गया — कोई खाता सिंक नहीं।", "ഈ ബ്രൗസറിൽ പ്രാദേശികമായി സംരക്ഷിച്ചു — അക്കൗണ്ട് സമന്വയമില്ല."],
    "Reset": ["Restablecer", "Réinitialiser", "Zurücksetzen", "रीसेट करें", "പുനഃസജ്ജമാക്കുക"],
    "Save changes": ["Guardar cambios", "Enregistrer les modifications", "Änderungen speichern", "परिवर्तन सहेजें", "മാറ്റങ്ങൾ സംരക്ഷിക്കുക"],
    "Your custom color": ["Tu color personalizado", "Votre couleur personnalisée", "Deine eigene Farbe", "आपका कस्टम रंग", "നിങ്ങളുടെ ഇഷ്ടാനുസൃത നിറം"],
    "Choose a color for your theme.": ["Elige un color para tu tema.", "Choisissez une couleur pour votre thème.", "Wähle eine Farbe für dein Design.", "अपनी थीम के लिए रंग चुनें।", "നിങ്ങളുടെ തീമിനായി ഒരു നിറം തിരഞ്ഞെടുക്കുക."],
    "Preview": ["Vista previa", "Aperçu", "Vorschau", "पूर्वावलोकन", "പ്രിവ്യൂ"],
    "Your accent": ["Tu acento", "Votre accent", "Dein Akzent", "आपका एक्सेंट", "നിങ്ങളുടെ ആക്സന്റ്"],
    "Recent colors": ["Colores recientes", "Couleurs récentes", "Zuletzt verwendete Farben", "हाल के रंग", "സമീപകാല നിറങ്ങൾ"],
    "Hue": ["Tono", "Teinte", "Farbton", "रंग", "നിറം"],
    "Saturation": ["Saturación", "Saturation", "Sättigung", "संतृप्ति", "സാച്ചുറേഷൻ"],
    "Brightness": ["Brillo", "Luminosité", "Helligkeit", "चमक", "തെളിച്ചം"],
    "Hex color": ["Color hexadecimal", "Couleur hexadécimale", "Hex-Farbe", "हेक्स रंग", "ഹെക്സ് നിറം"],
    "Enter a hex color like #CACACA.": ["Introduce un color hexadecimal como #CACACA.", "Saisissez une couleur hexadécimale comme #CACACA.", "Gib eine Hex-Farbe wie #CACACA ein.", "#CACACA जैसा हेक्स रंग दर्ज करें।", "#CACACA പോലെയുള്ള ഒരു ഹെക്സ് നിറം നൽകുക."],
    "Cancel": ["Cancelar", "Annuler", "Abbrechen", "रद्द करें", "റദ്ദാക്കുക"],
    "Save theme": ["Guardar tema", "Enregistrer le thème", "Design speichern", "थीम सहेजें", "തീം സംരക്ഷിക്കുക"],
    "Close custom color": ["Cerrar color personalizado", "Fermer la couleur personnalisée", "Eigene Farbe schließen", "कस्टम रंग बंद करें", "ഇഷ്ടാനുസൃത നിറം അടയ്ക്കുക"],
    "PROTOTYPE PROFILE": ["PERFIL DE PROTOTIPO", "PROFIL DE DÉMONSTRATION", "PROTOTYP-PROFIL", "प्रोटोटाइप प्रोफ़ाइल", "പ്രോട്ടോടൈപ്പ് പ്രൊഫൈൽ"],
    "Sample account data only — no real account is connected.": ["Solo datos de cuenta de muestra — no hay ninguna cuenta real conectada.", "Données de compte fictives uniquement — aucun compte réel n'est connecté.", "Nur Beispieldaten — kein echtes Konto ist verbunden.", "केवल नमूना खाता डेटा — कोई वास्तविक खाता नहीं जुड़ा है।", "മാതൃകാ അക്കൗണ്ട് ഡാറ്റ മാത്രം — യഥാർത്ഥ അക്കൗണ്ട് ബന്ധിപ്പിച്ചിട്ടില്ല."],
    "YOUR PROFILE": ["TU PERFIL", "VOTRE PROFIL", "DEIN PROFIL", "आपकी प्रोफ़ाइल", "നിങ്ങളുടെ പ്രൊഫൈൽ"],
    "A little mystery, a lot of good stories.": ["Un poco de misterio, muchas buenas historias.", "Un peu de mystère, beaucoup de bonnes histoires.", "Ein wenig Geheimnis, viele gute Geschichten.", "थोड़ा रहस्य, बहुत सारी अच्छी कहानियाँ।", "കുറച്ച് നിഗൂഢത, ധാരാളം നല്ല കഥകൾ."],
    "Member since 2023": ["Miembro desde 2023", "Membre depuis 2023", "Mitglied seit 2023", "2023 से सदस्य", "2023 മുതൽ അംഗം"],
    "3 devices": ["3 dispositivos", "3 appareils", "3 Geräte", "3 डिवाइस", "3 ഉപകരണങ്ങൾ"],
    "Edit profile": ["Editar perfil", "Modifier le profil", "Profil bearbeiten", "प्रोफ़ाइल संपादित करें", "പ്രൊഫൈൽ തിരുത്തുക"],
    "ACCOUNT OVERVIEW": ["RESUMEN DE LA CUENTA", "APERÇU DU COMPTE", "KONTOÜBERSICHT", "खाता अवलोकन", "അക്കൗണ്ട് അവലോകനം"],
    "Your account": ["Tu cuenta", "Votre compte", "Dein Konto", "आपका खाता", "നിങ്ങളുടെ അക്കൗണ്ട്"],
    "Active": ["Activo", "Actif", "Aktiv", "सक्रिय", "സജീവം"],
    "Email address": ["Dirección de correo", "Adresse e-mail", "E-Mail-Adresse", "ईमेल पता", "ഇമെയിൽ വിലാസം"],
    "Plan": ["Plan", "Formule", "Tarif", "प्लान", "പ്ലാൻ"],
    "Next billing date": ["Próxima fecha de cobro", "Prochaine date de facturation", "Nächstes Abrechnungsdatum", "अगली बिलिंग तिथि", "അടുത്ത ബില്ലിംഗ് തീയതി"],
    "November 12, 2026": ["12 de noviembre de 2026", "12 novembre 2026", "12. November 2026", "12 नवंबर 2026", "2026 നവംബർ 12"],
    "· Monthly": ["· Mensual", "· Mensuel", "· Monatlich", "· मासिक", "· പ്രതിമാസം"],
    "QUICK LINKS": ["ENLACES RÁPIDOS", "LIENS RAPIDES", "SCHNELLZUGRIFF", "त्वरित लिंक", "ദ്രുത ലിങ്കുകൾ"],
    "Appearance, language and playback": ["Apariencia, idioma y reproducción", "Apparence, langue et lecture", "Darstellung, Sprache und Wiedergabe", "रूप-रंग, भाषा और प्लेबैक", "രൂപം, ഭാഷ, പ്ലേബാക്ക്"],
    "Membership": ["Membresía", "Abonnement", "Mitgliedschaft", "सदस्यता", "അംഗത്വം"],
    "Standard plan · Monthly": ["Plan Estándar · Mensual", "Formule Standard · Mensuel", "Standardtarif · Monatlich", "मानक प्लान · मासिक", "സ്റ്റാൻഡേർഡ് പ്ലാൻ · പ്രതിമാസം"],
    "Devices": ["Dispositivos", "Appareils", "Geräte", "डिवाइस", "ഉപകരണങ്ങൾ"],
    "Manage your signed-in devices": ["Gestiona tus dispositivos conectados", "Gérez vos appareils connectés", "Verwalte deine angemeldeten Geräte", "अपने साइन-इन किए डिवाइस प्रबंधित करें", "സൈൻ ഇൻ ചെയ്ത ഉപകരണങ്ങൾ നിയന്ത്രിക്കുക"],
    "Help & support": ["Ayuda y soporte", "Aide et assistance", "Hilfe & Support", "सहायता और समर्थन", "സഹായവും പിന്തുണയും"],
    "Answers when you need them": ["Respuestas cuando las necesitas", "Des réponses quand vous en avez besoin", "Antworten, wenn du sie brauchst", "जब चाहिए तब जवाब", "ആവശ്യമുള്ളപ്പോൾ ഉത്തരങ്ങൾ"],
    "Signing out?": ["¿Cerrar sesión?", "Vous vous déconnectez ?", "Abmelden?", "साइन आउट करना है?", "സൈൻ ഔട്ട് ചെയ്യണോ?"],
    "This button is a visual placeholder. No account action will occur.": ["Este botón es un marcador visual. No se realizará ninguna acción en la cuenta.", "Ce bouton est un simple repère visuel. Aucune action de compte ne sera effectuée.", "Dieser Button ist nur ein Platzhalter. Es wird keine Kontoaktion ausgeführt.", "यह बटन केवल दिखावटी है। खाते पर कोई कार्रवाई नहीं होगी।", "ഈ ബട്ടൺ കാഴ്ചയ്ക്ക് മാത്രമാണ്. അക്കൗണ്ടിൽ യാതൊരു നടപടിയും ഉണ്ടാകില്ല."],
    "Sign out": ["Cerrar sesión", "Se déconnecter", "Abmelden", "साइन आउट", "സൈൻ ഔട്ട്"],
    "Profile initials: AM": ["Iniciales del perfil: AM", "Initiales du profil : AM", "Profilinitialen: AM", "प्रोफ़ाइल आद्याक्षर: AM", "പ്രൊഫൈൽ ഇനീഷ്യലുകൾ: AM"],
    "Edit profile is a visual prototype only.": ["Editar perfil solo es un prototipo visual.", "La modification du profil est un simple prototype visuel.", "Profil bearbeiten ist nur ein visueller Prototyp.", "प्रोफ़ाइल संपादित करना केवल एक दृश्य प्रोटोटाइप है।", "പ്രൊഫൈൽ തിരുത്തൽ ഒരു കാഴ്ചാ പ്രോട്ടോടൈപ്പ് മാത്രമാണ്."],
    "Subscription details are a visual prototype only.": ["Los detalles de la suscripción solo son un prototipo visual.", "Les détails de l'abonnement sont un simple prototype visuel.", "Abo-Details sind nur ein visueller Prototyp.", "सदस्यता विवरण केवल एक दृश्य प्रोटोटाइप है।", "സബ്സ്ക്രിപ്ഷൻ വിശദാംശങ്ങൾ ഒരു കാഴ്ചാ പ്രോട്ടോടൈപ്പ് മാത്രമാണ്."],
    "Device management is a visual prototype only.": ["La gestión de dispositivos solo es un prototipo visual.", "La gestion des appareils est un simple prototype visuel.", "Geräteverwaltung ist nur ein visueller Prototyp.", "डिवाइस प्रबंधन केवल एक दृश्य प्रोटोटाइप है।", "ഉപകരണ നിയന്ത്രണം ഒരു കാഴ്ചാ പ്രോട്ടോടൈപ്പ് മാത്രമാണ്."],
    "Help and support is a visual prototype only.": ["La ayuda y el soporte solo son un prototipo visual.", "L'aide et l'assistance sont un simple prototype visuel.", "Hilfe und Support sind nur ein visueller Prototyp.", "सहायता और समर्थन केवल एक दृश्य प्रोटोटाइप है।", "സഹായവും പിന്തുണയും ഒരു കാഴ്ചാ പ്രോട്ടോടൈപ്പ് മാത്രമാണ്."],
    "Sign out is disabled in this prototype.": ["Cerrar sesión está desactivado en este prototipo.", "La déconnexion est désactivée dans ce prototype.", "Abmelden ist in diesem Prototyp deaktiviert.", "इस प्रोटोटाइप में साइन आउट बंद है।", "ഈ പ്രോട്ടോടൈപ്പിൽ സൈൻ ഔട്ട് പ്രവർത്തനരഹിതമാണ്."]
};

let currentLanguage = "en";
let textBindings = [];
let attributeBindings = [];
let bindingsCollected = false;

function normalizeLanguage(value) {
    return LANGUAGES.includes(value) ? value : "en";
}

function translate(key, params) {
    const row = MESSAGES[key];
    const languageIndex = TRANSLATION_INDEX[currentLanguage];
    let template = key;

    if (row && typeof languageIndex === "number") {
        template = row[languageIndex] || key;
    }

    if (!params) {
        return template;
    }

    return template.replace(/\{(\w+)\}/g, (match, name) =>
        Object.prototype.hasOwnProperty.call(params, name)
            ? String(params[name])
            : match
    );
}

function collectBindings() {
    if (bindingsCollected) {
        return;
    }

    bindingsCollected = true;

    const walker = document.createTreeWalker(
        document.documentElement,
        NodeFilter.SHOW_TEXT
    );

    while (walker.nextNode()) {
        const node = walker.currentNode;
        const key = node.nodeValue.trim();
        const parent = node.parentElement;

        if (
            !key ||
            !MESSAGES[key] ||
            !parent ||
            parent.closest("script, style, .material-symbols-rounded, [data-i18n-ignore]")
        ) {
            continue;
        }

        textBindings.push({
            node,
            key,
            leading: node.nodeValue.match(/^\s*/)[0],
            trailing: node.nodeValue.match(/\s*$/)[0]
        });
    }

    const attributeNames = [
        "aria-label",
        "title",
        "placeholder",
        "data-demo-message",
        "data-label"
    ];

    document.querySelectorAll(
        "[aria-label], [title], [placeholder], [data-demo-message], [data-label]"
    ).forEach(element => {
        attributeNames.forEach(name => {
            const source = element.getAttribute(name);
            const key = source?.trim();

            if (key && MESSAGES[key]) {
                attributeBindings.push({ element, name, key });
            }
        });
    });

    const description = document.querySelector('meta[name="description"]');

    if (description) {
        const key = description.getAttribute("content")?.trim();

        if (key && MESSAGES[key]) {
            attributeBindings.push({
                element: description,
                name: "content",
                key
            });
        }
    }
}

function applyBindings() {
    textBindings.forEach(({ node, key, leading, trailing }) => {
        node.nodeValue = `${leading}${translate(key)}${trailing}`;
    });

    attributeBindings.forEach(({ element, name, key }) => {
        element.setAttribute(name, translate(key));
    });
}

export function setLanguage(value) {
    const nextLanguage = normalizeLanguage(value);
    const changed = nextLanguage !== currentLanguage;

    currentLanguage = nextLanguage;
    document.documentElement.lang = nextLanguage;

    collectBindings();
    applyBindings();

    if (changed) {
        document.dispatchEvent(
            new CustomEvent("bastet:languagechange", {
                detail: { language: nextLanguage }
            })
        );
    }

    return nextLanguage;
}

export function getLanguage() {
    return currentLanguage;
}

export function t(key, params) {
    return translate(key, params);
}
