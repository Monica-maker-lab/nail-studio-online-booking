# Testprotokoll – Monicas Nagelstudio

Modul: Webengineering  
Praktikum: 3  
Projekt: Online-Terminbuchung für Monicas Nagelstudio  
Stand: 16.12.2026

## 1. Ziel

Dieses Dokument beschreibt die automatisierten Tests der Webanwendung. Ziel ist es, wichtige Funktionen und Geschäftsregeln zu überprüfen und Fehler frühzeitig zu erkennen.

## 2. Testumgebung

- Programmiersprache: JavaScript
- Laufzeitumgebung: Node.js
- Testframework: integrierter Node.js-Test-Runner (`node:test`)
- Ausführung: `npm test`

## 3. Automatisierte Testfälle

| Test | Beschreibung | Erwartetes Ergebnis | Ergebnis |
|---|---|---|---|
| T-01 | Keine Besuche | Bei null bezahlten Besuchen wird keine Belohnung vergeben. | Bestanden |
| T-02 | Fünf Besuche | Nach fünf bezahlten Besuchen wird ein Rabatt von 10 % freigeschaltet. | Bestanden |
| T-03 | Zehn Besuche | Nach zehn bezahlten Besuchen wird eine kostenlose Dienstleistung freigeschaltet. | Bestanden |
| T-04 | Fünfzehn Besuche | Nach fünfzehn bezahlten Besuchen wird die nächste Rabattbelohnung freigeschaltet. | Bestanden |
| T-05 | Zwanzig Besuche | Nach zwanzig bezahlten Besuchen wird die nächste kostenlose Dienstleistung freigeschaltet. | Bestanden |
| T-06 | Gültige Buchungsdaten | Vollständige und gültige Buchungsdaten werden akzeptiert. | Bestanden |
| T-07 | Ungültige E-Mail-Adresse | Eine ungültige E-Mail-Adresse wird abgelehnt. | Bestanden |
| T-08 | Fehlende Datenschutzbestätigung | Eine Buchung ohne Zustimmung wird abgelehnt. | Bestanden |
| T-09 | Verfügbare Termine | Freie Termine werden entsprechend den Arbeitszeiten berechnet. | Bestanden |
| T-10 | Bestehende Buchung | Bereits belegte Zeiträume werden als nicht verfügbar erkannt. | Bestanden |
| T-11 | Gesperrter Zeitraum | Termine innerhalb eines gesperrten Zeitraums werden nicht angeboten. | Bestanden |

## 4. Testergebnisse

Die automatisierten Tests wurden mit folgendem Befehl ausgeführt:

```bash
npm test
```

Ergebnis der letzten dokumentierten Testausführung:

- Anzahl der Tests: 11
- Erfolgreich: 11
- Fehlgeschlagen: 0

Alle elf automatisierten Tests wurden erfolgreich ausgeführt.

## 5. Manuelle Funktionsprüfungen

Zusätzlich zu den automatisierten Tests wurden während der Entwicklung manuelle Prüfungen durchgeführt. Dazu gehörten insbesondere:

- Aufruf der Webseiten im Browser.
- Registrierung und Anmeldung eines Kundenkontos.
- Anzeige eigener Termine im Kundenbereich.
- Anmeldung im Administrationsbereich.
- Verwaltung von Dienstleistungen.
- Verwaltung von Arbeitszeiten und gesperrten Zeiträumen.
- Anzeige der Kunden- und Treueprogrammdaten.
- Prüfung von API-Endpunkten mit PowerShell.

Die manuellen Prüfungen dienten dazu, die Zusammenarbeit zwischen Frontend, Backend und Datenbank zu kontrollieren.

Nicht jede einzelne manuelle Prüfung wurde als automatisierter Test umgesetzt.

## 6. Fehlerbehebung und Bewertung

Während der Entwicklung wurden Fehler anhand von Testausgaben und manuellen Prüfungen untersucht und behoben.

Die automatisierten Tests überprüfen insbesondere die Buchungsvalidierung, die Berechnung verfügbarer Termine und die Regeln des Treueprogramms.

Die Testergebnisse zeigen, dass die elf implementierten automatisierten Testfälle erfolgreich sind. Sie stellen jedoch keine vollständige Garantie für Fehlerfreiheit in allen Anwendungssituationen dar.

## 7. Fazit

Die implementierten automatisierten Tests wurden erfolgreich bestanden. Zusammen mit den manuellen Funktionsprüfungen bilden sie die Grundlage für die Überprüfung der Webanwendung im Rahmen des Praktikums 3.
