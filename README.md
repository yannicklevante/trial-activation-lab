# Trial Activation Lab – boring.tax
Eigeninitiierte Bewerbungsarbeitsprobe von Yannick Levante (Stand 22.12.2026), unabhängig von boring.tax. KI-gestützt erstellt. Keine Beauftragung, keine Produktintegration. Befund: Die Stellenanzeige priorisiert Bankverbindung und ersten Beleg. Die tatsächliche Aktivierungsquote ist nicht öffentlich bekannt.

## Fachlicher Ansatz

Ich zeige, wie sich ein konkreter Schritt im Self-Service-Funnel prüfen lässt: Bankverbindung und erster Beleg. Für die operative Nutzung müssten zuerst die tatsächlichen Abbruchpunkte und bestehenden Automationen geprüft werden. Der Prototyp demonstriert Entscheidungslogik, Entwurfsqualität und Testbarkeit; er ist keine produktiv eingesetzte Lösung.

## Start
Öffnen Sie `index.html` lokal im Browser. Wählen Sie eines der acht synthetischen Konten und führen Sie den Workflow aus. Es werden nur die Entscheidung, ihre Begründung und gegebenenfalls ein redaktioneller Entwurf angezeigt. Keine Verbindung zu einem Produkt, CRM, einer Bank oder KI-API, kein Versand, keine personenbezogenen Daten.

## Reproduzierbare Tests
Node.js >= 18, keine Abhängigkeiten:
```bash
node build.js
node --test engine.test.js ui.test.js cohort.test.js
node cohort.js
```
`index.html` enthält den eingebetteten Engine-Code; `template.html` und `engine.js` sind die editierbaren Quellen. 18 von 18 automatisierten Tests bestanden: 14 Regeltests, ein UI-Testdouble für acht Szenarien und drei Kohortentests (erneut lokal ausgeführt am 22.12.2026). Alle acht Fälle wurden zusätzlich in Chromium geprüft. Der Testlauf ist in `test-results.txt` dokumentiert. Die Entscheidung ist deterministisch; künftige KI-Textvarianten müssten auf Fakten, zulässige Daten, Qualität und Freigabe geprüft werden.

## Produktionsentwurf, nicht implementiert
Produkt-Backend liefert pseudonyme Account-Events. Stable Assignment je Account und explizite Kontaktfreigabe. Ein n8n-Webhook validiert, dedupliziert, zieht aktuellen Produktstatus und erstellt ggf. einen Brevo-Entwurf. Vor einer tatsächlichen Zustellung in derselben Transaktion Sperren, den aktuellen Zustand, Rate-Limits, Abmeldungen und eine eindeutige Versand-ID prüfen. Auswertungen im CRM nach Kohorte, GA4/GTM nur mit geprüfter Einwilligung und ohne sensible Daten. Empfänger- und Versandprüfung durch Verantwortliche. Definitionen, APIs, Werbe-/Datenschutzfreigabe und Datenaufbewahrung mit den Verantwortlichen verifizieren.


## Kohorten und Browser
cohort.js verarbeitet die vier synthetischen Zuweisungen in sample.json. age und Ereigniszeiten sind Stunden ab Registrierung. Die Zähler activated und paid beziehen sich auf die getrennten Nenner n7 und n30. Für die Aktivierung müssen Bank und Beleg erstmals gleichzeitig vor Stunde 168 vorliegen. Für paid zählt ein Abo vor Stunde 720. Eine spätere Trennung ändert den historischen Erfolg nicht. Die Nachrichtenlogik prüft dagegen den aktuellen Status. Die Daten sind vorvalidierte Testdaten mit eindeutiger Reihenfolge, keine produktive Importschnittstelle. Drei Tests prüfen Zeitfenster, doppelte Zuweisung und Banktrennung.

Für den optionalen Browserlauf Python mit Playwright installieren, dann `python -m playwright install chromium` und `python browser.py` aus dem Projektordner. Alternativ einen lokalen Chromium-Pfad als Argument angeben. Der Lauf schreibt drei Bildausschnitte. browser-results.txt und test-results.txt dokumentieren die tatsächlichen Läufe. Der Simulationszeitpunkt ist fest auf den 19.12.2026 gesetzt.

## Grenzen
Ausrichtung, fachliche Anforderungen und Freigabe: Yannick Levante. Text, Programmierung, Recherche und Testausführung erfolgten mit KI-Unterstützung. Die Arbeit demonstriert damit KI-gestützte Lösungsentwicklung, keine eigenständige Softwareentwicklung ohne Assistenz. Die Regeln entscheiden ohne Sprachmodell. Vor einem Einsatz fehlen unter anderem die Prüfung der bestehenden Automationen, Zielseiten, Abmeldelinks, echte Zustellkontrollen und ein Datenschutzreview. Quellen in SOURCES.md.

## Nächste Schritte (Vorschlag für 2027)

1. Woche 1–2: vorhandene Kampagnen, Agenten, Events und CRM-Zuweisung auditieren.
2. Woche 3–4: bei bestätigtem Engpass kontrollierten Aktivierungstest beginnen.
3. Woche 5–8: reife 7-Tage- und 30-Tage-Kohorten auswerten, CAC und wiederkehrenden Umsatz nach Kanal und Angebot prüfen. Spätere Kohorten erst nach Ablauf ihres Messfensters bewerten.

Für beratungsintensive Kunden parallel qualifizierte Demos, Opportunities und Abschlüsse im CRM erfassen. Ob die Maßnahme sinnvoll ist, entscheidet der gemessene Ist-Funnel.
