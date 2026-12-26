// Vorlage für alle Sprachen. Kern und Worker liefern immer diese deutschen Texte, auch gespeichert; übersetzt wird erst beim Anzeigen (siehe index.ts).
export const de = {
  // Reiter und Start
  tab_scan: 'Scannen', tab_collection: 'Sammlung', tab_donate: 'Spenden', tab_settings: 'Einstellungen',
  app_starting: 'App wird gestartet …', storage_blocked: 'Der Speicher der App lässt sich nicht öffnen. Ist auf dem Handy noch Platz frei?',
  worker_failed: 'Die Erkennung konnte nicht starten. Bitte die App neu öffnen und Android System WebView aktualisieren.',
  failed: 'Das hat nicht geklappt.', failed_detail: 'Das hat nicht geklappt. Bitte noch einmal versuchen. ({detail}, Speicher {gb} GB)',
  language: 'Sprache', language_choose: 'Sprache wählen', language_hint: 'Du kannst sie später in den Einstellungen ändern.', next: 'Weiter',

  // Scannen
  home_title: 'Was ist deine Karte wert?', take_photo: 'Karte fotografieren', pick_photo: 'Foto auswählen',
  home_tip: 'Leg die Karte flach und ohne Hülle auf einen einfarbigen Untergrund. Alle vier Ecken müssen im Bild sein.',
  recognizing: 'Karte wird erkannt …', again: 'Neu', result: 'Ergebnis', retake: 'Neu fotografieren',
  camera_denied: 'Die App darf nicht auf die Kamera zugreifen. Erlaube es in den Android-Einstellungen unter Apps > PokeCard Scanner > Berechtigungen, oder wähle ein Foto aus der Galerie.',
  camera_empty: 'Die Kamera hat kein Foto geliefert. Du kannst stattdessen ein Foto aus der Galerie wählen.',
  your_photo: 'Dein Foto', evaluate_card: 'Karte {n} auswerten',
  which_card: 'Welche Karte ist es?', not_recognized: 'Karte nicht erkannt',
  compare_hint: 'Die Erkennung ist nicht eindeutig. Vergleiche Bild und Nummer mit deiner Karte.', search_hint: 'Suche die Karte über Namen und Nummer.',
  no_number: 'ohne Nummer', no_picture: 'Kein Bild',
  search_self: 'Selbst suchen', search_label: 'Name, Set oder Nummer', search_example: 'z. B. Glurak 4/102', all: 'Alle',
  nothing_found: 'Nichts gefunden. Versuche nur den Namen oder die Nummer, zum Beispiel „4/102“.',
  number: 'Nr. {n}', number_unknown: 'Nr. unbekannt', other_card: 'Andere Karte wählen', which_language: 'Welche Sprache hat deine Karte?',
  details_loading: 'Kartendaten werden geladen …', variant: 'Variante', which_variant: 'Welche Variante hast du?',
  variant_hint: 'Der Preis hängt davon ab. Auf einem Foto ist der Glanz nicht sicher zu erkennen, deshalb entscheidest du.',
  special_editions: 'Sonderausgaben', retry: 'Erneut versuchen', prices_loading: 'Preise werden geladen …',
  save_copy: 'Weiteres Exemplar speichern', cancel: 'Abbrechen', saved_once: 'Diese Karte ist schon einmal in deiner Sammlung.', saved_often: 'Diese Karte ist schon {n}-mal in deiner Sammlung.',
  save: 'In Sammlung speichern', save_without: 'Ohne Preise speichern', save_failed: 'Die Karte konnte nicht gespeichert werden. Ist auf dem Handy noch Speicher frei?',

  // Hinweise zum Foto
  photo_no_card: 'Auf dem Foto ist keine Kartenvorderseite zu erkennen. Lege die Karte mit dem Bild nach oben auf einen einfarbigen Untergrund und fotografiere sie von oben.',
  photo_cut: 'Die Karte ist am Bildrand angeschnitten. Für das Centering müssen alle vier Ecken zu sehen sein.',
  photo_small: 'Die Karte ist klein im Bild. Geh näher heran, dann werden Nummer und Centering genauer.',
  photo_blurred: 'Das Foto ist unscharf. Halte das Handy ruhig und tippe zum Scharfstellen auf die Karte.',
  photo_glare: 'Auf der Karte spiegelt sich Licht. Dreh sie etwas oder fotografiere ohne Blitz.',
  photo_tilted: 'Das Foto ist schräg aufgenommen. Halte das Handy möglichst genau über die Karte.',
  photo_many: 'Mehrere Karten gefunden. Tippe auf dem Foto auf eine andere Karte, um sie auszuwerten.',
  photo_unreadable: 'Diese Datei lässt sich nicht als Bild öffnen. Bitte ein Foto als JPG oder PNG verwenden.',
  photo_tiny: 'Das Bild ist zu klein. Bitte ein größeres Foto verwenden.', photo_gone: 'Diese Aufnahme ist nicht mehr vorhanden. Bitte neu fotografieren.',
  card_unknown: 'Diese Karte gibt es im Katalog nicht.', variants_missing: 'Zu dieser Karte gibt es keine Variantendaten.',

  // Varianten
  finish_non_holo: 'Normal', finish_holo: 'Holo', finish_reverse_holo: 'Reverse Holo', finish_poke_ball: 'Pokéball-Muster', finish_master_ball: 'Meisterball-Muster', finish_cosmos_holo: 'Cosmos Holo',
  finish_energy_symbol: 'Energiesymbol-Muster', finish_mirror_holo: 'Mirror Holo', finish_cracked_ice_holo: 'Cracked Ice Holo', finish_confetti_holo: 'Konfetti-Holo', finish_glossy: 'Glänzend',
  edition_first_edition: '1. Edition', edition_shadowless: 'Shadowless', edition_unlimited: 'Unlimited', edition_no_rarity: 'ohne Seltenheitssymbol', edition_4th_print: '4. Druck (1999–2000)',
  hint_non_holo: 'Nichts an der Karte glänzt.', hint_holo: 'Das Bild glänzt, der Rest nicht.', hint_reverse_holo: 'Alles außer dem Bild glänzt.',
  hint_poke_ball: 'Glanz mit eingearbeiteten Pokébällen.', hint_master_ball: 'Glanz mit eingearbeiteten Meisterbällen.', hint_cosmos_holo: 'Glanz mit Kreisen und Punkten wie ein Sternenhimmel.',
  hint_first_edition: 'Kleiner Stempel „Edition 1“ neben dem Bild.', hint_shadowless: 'Kein Schatten rechts neben dem Bild, kein Editionsstempel.',
  hint_unlimited: 'Kein Editionsstempel.', hint_4th_print: 'Copyright-Zeile endet mit „1999–2000“.', hint_no_rarity: 'Unten rechts fehlt das Seltenheitssymbol.', special_edition: 'Sonderausgabe',

  // Herkunft
  origin: 'Herkunft', booster: 'Booster', display: 'Display', released: 'Erschienen', scanned: 'Gescannt', unclear: 'nicht eindeutig', booster_unclear: 'Booster nicht eindeutig',
  booster_of: 'Booster „{set}“', display_of: 'Display „{set}“',
  origin_unknown: 'Das Set ist unbekannt.', origin_special: 'Sonderausgabe: Sie lag nicht in normalen Boostern, die genaue Herkunft ist nicht eindeutig.',
  origin_expansion: 'Welches Boostermotiv die Karte enthielt, lässt sich nicht erkennen. Manche Karten lagen auch in Themendecks dieses Sets.',
  origin_special_set_ja: 'Spezialset: Ob es ein eigenes Display gab, ist nicht eindeutig.',
  origin_special_set: 'Spezialset: Die Booster gab es meist nur in Kollektionen und Boxen, ein reguläres Display ist nicht zuzuordnen.',
  origin_none: '{kind}: keinem Booster oder Display eindeutig zuzuordnen.',
  kind_promo: 'Promokarte', kind_deck: 'Karte aus einem Themendeck oder Trainer Kit', kind_prize: 'Preiskarte', kind_tie_in: 'Karte aus einer Partneraktion', kind_box: 'Karte aus einer Box oder Kollektion', kind_energy: 'Energiekarte ohne eigenes Set', kind_other: 'Sonderkarte',

  // Preise
  prices: 'Preise', not_available: 'nicht verfügbar', no_date: 'ohne Datum', original: 'im Original {amount}',
  price_offer: 'Angebot', price_average: 'Marktdurchschnitt', price_sale: 'Echter Verkauf',
  raw_value: 'Wert raw (unbewertet)', psa_value: 'Wert in PSA 10', raw_sale: 'Letzter Verkaufspreis, raw', psa_sale: 'Letzter Verkaufspreis, PSA 10',
  psa_asking: 'PSA 10 wird abgefragt …', psa_ask: 'PSA 10 abfragen', psa_ask_again: 'PSA 10 neu abfragen', psa_asked: 'PSA 10 zuletzt abgefragt: {day}.', psa_cost: 'Eine Abfrage kostet 2 deiner täglichen Punkte bei PokemonPriceTracker.',
  prices_stale: 'Diese Preise sind älter: Die Quelle war zuletzt nicht erreichbar. Stand der Abfrage: {day}.', more_prices: 'Weitere Preise', ecb: 'Umgerechnet mit dem Tageskurs der EZB.', ebay: 'Verkaufte Karten auf eBay ansehen',
  label_trend: 'Trendpreis', label_market: 'Marktpreis aus Verkäufen', label_7: 'Verkaufsschnitt 7 Tage', label_30: 'Verkaufsschnitt 30 Tage', label_low: 'Günstigstes Angebot', label_day: 'Verkäufe des letzten Tages',
  label_median: 'Median aus {n} Verkäufen', label_source: 'Marktwert laut Quelle', label_last: 'Letzter Verkauf', label_last_day: 'Letzter Verkaufstag, Schnitt aus {n} Verkäufen', several: 'mehreren',
  label_compare: 'Zum Vergleich: {what}, englische Ausgabe',
  note_cardmarket: 'Cardmarket führt alle europäischen Sprachen zusammen und nennt keinen eigenen Preis je Sprache.', note_english: 'Preis der englischen Ausgabe.', note_low: 'Beliebiger Zustand, oft stark bespielt.',
  note_day: 'Tagesschnitt echter Verkäufe. Einzelne Verkäufe veröffentlicht Cardmarket nicht.', note_psa: 'Verkäufe auf eBay und Fanatics Collect, ohne Trennung nach Druckvariante.',
  missing_sale: 'Cardmarket meldet keinen Verkauf für diese Variante.', missing_raw: 'Für diese Variante liegt kein Marktpreis vor.', missing_psa_language: 'Für diese Sprache gibt es keine Quelle mit PSA-10-Verkäufen.', missing_psa: 'Kein PSA-10-Verkauf bekannt.',
  psa_not_asked: 'Noch nicht abgefragt.', psa_no_key: 'Dafür fehlt noch dein eigener, kostenloser API-Schlüssel von PokemonPriceTracker. Wie du ihn bekommst, steht unter Einstellungen.',
  psa_bad_key: 'PokemonPriceTracker hat den API-Schlüssel nicht angenommen. Bitte prüfe ihn unter Einstellungen.', psa_no_product: 'Für diese Variante ist keine Zuordnung zu PSA-10-Verkäufen bekannt.', psa_failed: 'PSA-10-Preise sind gerade nicht abrufbar.',

  // Datenquellen
  source_cards: 'Die Kartendatenbank', source_prices: 'Die Preisquelle', source_rates: 'Die Kursquelle',
  offline: '{source} ist nicht erreichbar. Bitte die Internetverbindung prüfen.', limit: 'Das Abfragelimit von {source} ist erreicht. Bitte später erneut versuchen.',
  limit_hours: 'Das Abfragelimit von {source} ist erreicht. Wieder möglich in etwa {n} Stunden.', limit_minutes: 'Das Abfragelimit von {source} ist erreicht. Wieder möglich in etwa {n} Minuten.',
  key_rejected: '{source} hat den API-Schlüssel abgelehnt.', source_error: '{source} antwortet gerade nicht richtig (Fehler {n}).', source_garbled: '{source} hat eine unlesbare Antwort geschickt.',

  // Cardmarket
  sell: 'Auf Cardmarket verkaufen', sell_exact: 'Öffnet die Seite genau dieser Karte. Beim Einstellen wählst du dort:',
  sell_search: 'Für diese Karte ist keine Produktseite bekannt. Der Knopf öffnet die Suche nach dem Namen, achte dort auf Set und Nummer:',
  card: 'Karte', condition: 'Zustand', condition_self: 'musst du selbst einschätzen', as_of: 'Stand {day}', sell_button: 'Auf Cardmarket inserieren', sell_button_search: 'Auf Cardmarket suchen',

  // Sammlung
  sort_by: 'Sortieren nach', sort_value: 'Wert', sort_edition: 'Edition', sort_date: 'Scandatum', sorted_down: 'Absteigend sortiert, umkehren', sorted_up: 'Aufsteigend sortiert, umkehren',
  collection_blocked: 'Die Sammlung lässt sich nicht öffnen. Bitte die App neu starten.', collection_loading: 'Sammlung wird geladen …', collection_empty: 'Hier landen deine gescannten Karten, mit deinem eigenen Foto.', scan_first: 'Erste Karte scannen',
  one_card: '1 Karte', many_cards: '{n} Karten', value_raw: 'Wert raw', without_price: '{n} ohne Preis', copies: '{n}× vorhanden',
  entry_gone: 'Diese Karte gibt es nicht mehr.', entry_blocked: 'Die Karte lässt sich nicht laden.', entry_loading: 'Karte wird geladen …', change_failed: 'Die Änderung konnte nicht gespeichert werden.', prices_kept: 'Die bisherigen Preise bleiben gespeichert.', delete_failed: 'Die Karte konnte nicht gelöscht werden.',
  photo_of_card: 'Dein Foto der Karte', show_cut: 'Zugeschnittene Karte zeigen', show_whole: 'Ganzes Foto zeigen', asked_on: 'Abgefragt: {day}', no_prices_yet: 'Für diese Karte wurden noch keine Preise geladen.', refreshing: 'Preise werden aktualisiert …', refresh: 'Preise aktualisieren',
  other_copies: 'Weitere Exemplare', delete_final: 'Endgültig löschen', keep: 'Behalten', delete_warning: 'Karte und Foto werden aus der App gelöscht. Das lässt sich nicht rückgängig machen.', delete_card: 'Karte löschen',

  // Centering
  centering: 'Centering', outer: 'Kartenkante', inner: 'Innenrahmen', left: 'links', right: 'rechts', top: 'oben', bottom: 'unten',
  frame_unclear: 'Auf dieser Karte ist kein Rahmen sicher zu erkennen, etwa bei Full-Art-Karten. Ziehe die vier Innenlinien auf eine durchgehende Randlinie. Gibt es keine, lässt sich das Centering so nicht messen.',
  card_flat: 'Deine Karte, entzerrt', lines: 'Messlinien', line_tap: 'Linie antippen und ziehen', line_back: 'Linie ein Stück nach links oder oben', line_forward: 'Linie ein Stück nach rechts oder unten', left_right: 'links / rechts', top_bottom: 'oben / unten',
  grade_ok: 'Vorderseite erfüllt die PSA-Centering-Vorgabe für {grade}.', grade: 'Note {n}', grade_none: 'Vorderseite liegt außerhalb der PSA-Vorgaben (schlechter als 90/10).', borderline: 'Knapp an der Grenze: Messfehler können hier entscheiden.',
  measured: 'Automatisch gemessen. Bitte prüfe, ob die Linien genau auf Kante und Rahmen liegen.', centering_only: 'Centering allein sagt keine PSA-Note voraus. Ecken, Kanten, Oberfläche und die Rückseite zählen ebenfalls und werden hier nicht geprüft.',

  // Einstellungen
  psa_prices: 'PSA-10-Preise', psa_about: 'PSA-10-Werte kommen von PokemonPriceTracker. Dafür brauchst du einen eigenen kostenlosen API-Schlüssel (API-Key). Er reicht für rund 50 Karten am Tag. Alles andere funktioniert auch ohne.',
  key_step_1: 'Bei {link} kostenlos ein Konto anlegen.', key_step_2: 'Auf der Seite {link} einen Schlüssel erzeugen und kopieren.', key_step_3: 'Hier einfügen und auf „Speichern“ tippen.',
  key: 'API-Schlüssel', key_save: 'Speichern', key_saved: 'Schlüssel gespeichert.', key_removed: 'Schlüssel entfernt.', key_private: 'Der Schlüssel bleibt auf diesem Handy und wird nur an PokemonPriceTracker geschickt.',
  data: 'Daten und Lizenzen', catalog: '{n} Karten in 7 Sprachen, Stand {day}. Neuere Sets kommen mit einer neuen App-Version.', data_local: 'Fotos und Sammlung liegen nur auf diesem Handy. Wenn du die App deinstallierst, sind sie weg.',
  license_cards: 'Kartendaten, Bilder und Preise (Cardmarket, TCGplayer): {link}, CC BY 4.0', license_detector: 'Kartenerkennung: LeoTri pokemon-card-detector, AGPL-3.0', license_models: 'Bildvergleich: DINOv2, Apache-2.0. Texterkennung: PaddleOCR, Apache-2.0',
  donate: 'App unterstützen', donate_about: 'Die App ist kostenlos. Wenn sie dir gefällt, kannst du freiwillig spenden. Den Betrag wählst du bei PayPal selbst.', donate_button: 'Mit PayPal spenden',
  unofficial: 'Inoffizielle App, keine Verbindung zu Nintendo, The Pokémon Company oder PSA.',
};
export type Texts = Record<keyof typeof de, string>;

/** Setzt Werte in die Platzhalter ein: „{n} Karten“. */
export const fill = (text: string, values: Record<string, string | number> = {}) => text.replace(/\{(\w+)\}/g, (all, k) => String(values[k] ?? all));
