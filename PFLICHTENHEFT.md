# Pflichtenheft – Online-Terminbuchung für Monicas Nagelstudio

Modul: Webengineering  
Praktikum: 2  
Projekt: Online-Terminbuchung für Monicas Nagelstudio  
Hochschule: Hochschule Niederrhein  



## 1. Einleitung

### 1.1 Ziel des Dokuments

Dieses Pflichtenheft beschreibt die technische und organisatorische Umsetzung der im Lastenheft definierten Anforderungen an eine Webanwendung zur Online-Terminbuchung für Monicas Nagelstudio.
Es dient als Grundlage für die Planung, Entwicklung und Überprüfung der Anwendung.

### 1.2 Projektziel

Ziel des Projekts ist die Entwicklung einer webbasierten Anwendung, über die Kunden selbstständig und jederzeit Termine für verschiedene Nageldienstleistungen buchen und verwalten können.
Die Nageldesignerin soll außerdem einen Administrationsbereich erhalten, um Termine, Dienstleistungen, Arbeitszeiten und gesperrte Zeiträume zu verwalten.
Zusätzlich soll ein Treueprogramm integriert werden, mit dem Kunden für abgeschlossene und bezahlte Besuche Belohnungen erhalten können.

### 1.3 Ausgangssituation

Die Nageldesignerin verwaltet ihre Termine bisher ohne ein digitales Buchungssystem. Dadurch fehlt eine zentrale Möglichkeit, Termine online zu buchen und zu verwalten.

Die geplante Anwendung soll diesen Prozess vereinfachen und Doppelbuchungen verhindern.

### 1.4 Grundlage

Die fachlichen Anforderungen und Rahmenbedingungen dieses Pflichtenhefts basieren auf dem im Praktikum 1 erstellten Lastenheft.



## 2. Technisches Umsetzungskonzept

### 2.1 Verwendete Technologien

Für die Entwicklung der Webanwendung sind folgende Technologien vorgesehen:

- HTML: Strukturierung der einzelnen Webseiten.
- CSS: Gestaltung der Benutzeroberfläche und responsive Darstellung.
- JavaScript: Umsetzung der interaktiven Funktionen und Eingabevalidierungen.
- Node.js: Serverseitige Verarbeitung der Anfragen und Buchungslogik.
- PostgreSQL: Speicherung und Verwaltung der Anwendungsdaten.

### 2.2 Technischer Aufbau

Die Anwendung wird in drei Bereiche aufgeteilt:

1. Frontend: Darstellung der Webseiten und Interaktion mit den Benutzerinnen.
2. Backend: Verarbeitung der Buchungen, Verwaltung der Benutzerkonten und Überprüfung der Geschäftsregeln.
3. Datenbank (PostgreSQL): Relationale Speicherung von Kundendaten, Dienstleistungen, Terminen, Arbeitszeiten, Sperrzeiten und Belohnungen.

Das Frontend kommuniziert mit dem Backend. Das Backend greift auf die Datenbank zu und überprüft beispielsweise vor jeder Buchung, ob der gewünschte Termin noch verfügbar ist.

### 2.3 Aufbau der Benutzeroberfläche

Die Anwendung wird aus folgenden Seiten und Bereichen bestehen:

- Startseite mit Übersicht der Dienstleistungen
- Terminauswahl mit verfügbaren Tagen und Uhrzeiten
- Eingabe der Kontaktdaten und Buchungsübersicht
- Buchungsbestätigung mit Buchungscode
- Stornierungsseite
- Registrierung und Login
- Bereich „Meine Termine“
- Administrationsbereich für die Nageldesignerin
- Datenschutz und Impressum

### 2.4 Datenverwaltung

Die Datenbank soll folgende Bereiche enthalten:

- Kundinnen: Persönliche Daten und Zugangsdaten
- Dienstleistungen: Name, Beschreibung, Preis und Dauer
- Termine: Datum, Uhrzeit, Kundin, Dienstleistung und Status
- Arbeitszeiten: Beginn und Ende der Arbeitszeiten je Wochentag
- Sperrzeiten: Gesperrte Zeiträume und deren Gründe
- Belohnungen: Art, Status und Zuordnung zu einer Kundin

Die Daten werden so miteinander verknüpft, dass Termine und Belohnungen eindeutig den jeweiligen Kundinnen zugeordnet werden können.



## 3. Implementierungsplanung

Die Entwicklung der Webanwendung erfolgt in mehreren aufeinander aufbauenden Phasen. Ziel ist es, die Anforderungen aus dem Lastenheft schrittweise umzusetzen und die einzelnen Funktionen regelmäßig zu überprüfen.

### 3.1 Entwicklungsphasen

| Phase | Aufgaben | Ergebnis |
|---|---|---|
| 1. Vorbereitung | Anforderungen analysieren, Projektstruktur in GitLab erstellen und Technologien festlegen | Vorbereitete Entwicklungsumgebung |
| 2. Frontend | HTML-Seiten für die verschiedenen Bereiche der Anwendung erstellen | Grundstruktur der Webanwendung |
| 3. Gestaltung | CSS für Layout, Farben, Schriftarten und responsive Darstellung einsetzen | Benutzerfreundliche Oberfläche |
| 4. Backend | Serverseitige Funktionen mit Node.js entwickeln | Verarbeitung der Benutzereingaben |
| 5. Datenbank | PostgreSQL-Datenbank und Tabellen für Kunden, Dienstleistungen, Termine und Belohnungen erstellen | Dauerhafte Datenspeicherung |
| 6. Buchungssystem | Freie Termine anzeigen, Buchungen speichern und Doppelbuchungen verhindern | Funktionsfähige Terminbuchung |
| 7. Benutzerverwaltung | Registrierung, Anmeldung, Kundenbereich und Administrationsbereich umsetzen | Verwaltung der Benutzer und Termine |
| 8. Zusatzfunktionen | Stornierung, Verwaltung gesperrter Zeiten und Treueprogramm implementieren | Umsetzung der zusätzlichen Funktionen |
| 9. Tests und Fehlerbehebung | Funktionen testen, Fehler identifizieren und beheben | Überprüfte Webanwendung |
| 10. Abschluss | Anwendung fertigstellen und für die Präsentation vorbereiten | Präsentationsfähiger Projektstand |

### 3.2 Arbeitsorganisation

Das Projekt wird selbstständig von einer Person bearbeitet (Ich).

Die Aufgaben umfassen:
- Analyse der Anforderungen aus dem Lastenheft
- Planung und Entwicklung der Benutzeroberfläche mit HTML, CSS und JavaScript
- Entwicklung der serverseitigen Funktionen mit Node.js
- Einrichtung und Verwaltung der PostgreSQL-Datenbank
- Implementierung des Buchungssystems und der Zusatzfunktionen
- Durchführung der Tests und Behebung von Fehlern
- Dokumentation und Vorbereitung der Präsentation

### 3.3 Versionsverwaltung

Der Quellcode und die Projektdokumentation werden in einem privaten GitLab-Projekt verwaltet.

Änderungen werden regelmäßig durch Commits gespeichert. Dadurch bleibt der Entwicklungsstand nachvollziehbar und frühere Versionen können bei Bedarf wiederhergestellt werden.



## 4. Testkonzept

Die Webanwendung wird während und nach der Entwicklung getestet. Ziel ist es, sicherzustellen, dass alle wichtigen Funktionen korrekt arbeiten und die Anforderungen aus dem Lastenheft erfüllt werden.

### 4.1 Testmethoden

Für die Überprüfung werden folgende Testmethoden verwendet:

- Funktionstests: Überprüfung der einzelnen Funktionen, z. B. Terminbuchung und Stornierung.
- Eingabevalidierung: Überprüfung, ob fehlerhafte oder unvollständige Eingaben erkannt werden.
- Integrationstests: Überprüfung, ob Frontend, Backend und Datenbank korrekt zusammenarbeiten.
- Responsive Tests: Überprüfung der Darstellung auf Smartphones, Tablets und PCs.
- Sicherheitstests: Überprüfung des Zugriffs auf geschützte Bereiche und des Umgangs mit Passwörtern.

### 4.2 Testfälle

| Test-ID | Testfall | Durchführung | Erwartetes Ergebnis |
|---|---|---|---|
| T-01 | Dienstleistungen anzeigen | Startseite öffnen und Dienstleistungsübersicht aufrufen | Alle angebotenen Dienstleistungen mit Preis und Dauer werden angezeigt |
| T-02 | Termin buchen | Eine Dienstleistung und einen freien Termin auswählen und Buchung absenden | Der Termin wird gespeichert und ein Buchungscode wird angezeigt |
| T-03 | Doppelbuchung verhindern | Versuchen, einen bereits gebuchten Termin erneut zu buchen | Die zweite Buchung wird verhindert |
| T-04 | Ungültige Uhrzeit | Einen Termin außerhalb der Arbeitszeiten auswählen | Der Termin kann nicht gebucht werden |
| T-05 | Gesperrte Zeit | Einen Termin innerhalb eines vom Administrator gesperrten Zeitraums auswählen | Der Termin wird nicht als verfügbar angezeigt |
| T-06 | Termin stornieren | Einen Termin mehr als 24 Stunden vor Beginn stornieren | Die Stornierung ist erfolgreich und der Termin wird wieder verfügbar |
| T-07 | Verspätete Stornierung | Versuchen, einen Termin weniger als 24 Stunden vor Beginn zu stornieren | Die Stornierung wird abgelehnt |
| T-08 | Pflichtfelder prüfen | Eine Buchung ohne erforderliche Angaben absenden | Eine verständliche Fehlermeldung wird angezeigt |
| T-09 | Kundenkonto | Einen Benutzer registrieren und anmelden | Registrierung und Anmeldung funktionieren |
| T-10 | Administrationsbereich | Den Administrationsbereich ohne Anmeldung öffnen | Der Zugriff wird verweigert |
| T-11 | Treueprogramm | Fünf, fünfzehn, fünfundzwanzig usw. abgeschlossene und bezahlte Besuche erfassen | Ein Rabatt von 10 % wird freigeschaltet |
| T-12 | Kostenlose Behandlung | Zehn, zwanzig, dreißig usw. abgeschlossene und bezahlte Besuche erfassen | Eine kostenlose Dienstleistung bis zu einem Wert von 40 € wird freigeschaltet |
| T-13 | Nicht bezahlter Termin | Einen stornierten oder nicht wahrgenommenen Termin prüfen | Der Besuch wird nicht für das Treueprogramm gezählt |
| T-14 | Responsive Darstellung | Anwendung auf Smartphone, Tablet und PC öffnen | Inhalte werden korrekt und benutzerfreundlich dargestellt |

### 4.3 Umgang mit Fehlern

Werden während der Tests Fehler festgestellt, werden diese dokumentiert und anschließend behoben.
Nach der Fehlerbehebung wird der betreffende Test erneut durchgeführt, um sicherzustellen, dass die Funktion korrekt arbeitet.



## 5. Abnahmekriterien

Die Webanwendung gilt als erfolgreich umgesetzt, wenn die folgenden Abnahmekriterien erfüllt sind.

### 5.1 Funktionale Abnahmekriterien

| ID | Abnahmekriterium |
|---|---|
| AK-01 | Alle angebotenen Dienstleistungen werden mit ihrem jeweiligen Preis und ihrer Dauer angezeigt. |
| AK-02 | Kunden können eine Dienstleistung auswählen und einen verfügbaren Termin buchen. |
| AK-03 | Eine Buchung wird nur erfolgreich gespeichert, wenn der ausgewählte Termin noch verfügbar ist. Doppelbuchungen werden verhindert. |
| AK-04 | Es können nur Termine innerhalb der festgelegten Arbeitszeiten gebucht werden. |
| AK-05 | Gesperrte Zeiträume können nicht für eine Terminbuchung ausgewählt werden. |
| AK-06 | Kunden können einen Termin bis spätestens 24 Stunden vor dem Terminbeginn online stornieren. |
| AK-07 | Eine Stornierung weniger als 24 Stunden vor Terminbeginn wird abgelehnt. |
| AK-08 | Vor dem Abschluss einer Buchung müssen die erforderlichen Angaben gemacht und die Datenschutzhinweise bestätigt werden. |
| AK-09 | Nach erfolgreicher Buchung wird ein eindeutiger Buchungscode mit sechs Zeichen angezeigt. Die Adresse des Nagelstudios wird erst danach angezeigt. |
| AK-10 | Kunden können ein Benutzerkonto erstellen, sich anmelden und ihre eigenen Termine einsehen. |
| AK-11 | Der Administrationsbereich ist nur nach erfolgreicher Anmeldung zugänglich. |
| AK-12 | Bei jedem fünften, fünfzehnten, fünfundzwanzigsten usw. abgeschlossenen und bezahlten Besuch erhält der Kunde einen Rabatt von 10 % für eine Buchung. |
| AK-13 | Bei jedem zehnten, zwanzigsten, dreißigsten usw. abgeschlossenen und bezahlten Besuch erhält der Kunde eine kostenlose Dienstleistung im Wert von bis zu 40 €. |
| AK-14 | Stornierte und nicht wahrgenommene Termine werden nicht für das Treueprogramm gezählt. Eine eingelöste kostenlose Dienstleistung zählt ebenfalls nicht als bezahlter Besuch. |
| AK-15 | Bereits gesammelte Besuche bleiben erhalten, auch wenn sich ein Kunde später mit derselben E-Mail-Adresse registriert. Eine Belohnung kann pro Buchung nur einmal eingelöst werden. |

### 5.2 Allgemeine Abnahme

Zusätzlich zu den funktionalen Kriterien müssen folgende Bedingungen erfüllt sein:

- Die Anwendung ist auf Smartphones, Tablets und PCs benutzerfreundlich bedienbar.
- Eingaben werden auf Vollständigkeit und Gültigkeit überprüft.
- Fehler werden durch verständliche Meldungen angezeigt.
- Geschützte Bereiche und personenbezogene Daten sind vor unberechtigtem Zugriff geschützt.
- Die wichtigsten Funktionen der Anwendung wurden erfolgreich getestet.



## 6. Dokumentation der KI-Nutzung

Bei der Erstellung des Pflichtenhefts wurden KI-gestützte Werkzeuge zur Unterstützung verwendet.

### 6.1 Verwendete KI-Systeme

- ChatGPT von OpenAI
- Claude von Anthropic

### 6.2 Einsatzbereiche

Die KI-Systeme wurden für folgende Aufgaben eingesetzt:

- Unterstützung bei der Strukturierung des Pflichtenhefts.
- Verbesserung und sprachliche Überarbeitung von Formulierungen.
- Unterstützung bei der Planung der technischen Umsetzung.
- Erstellung und Überarbeitung von Testfällen.
- Formulierung und Überprüfung von Abnahmekriterien.

### 6.3 Verwendete Prompts

Die KI-Systeme wurden durch gezielte Eingaben zur Unterstützung bei der Erstellung des Pflichtenhefts verwendet.

Beispielhafte Aufgabenstellungen waren:

- Entwicklung geeigneter Testfälle und Abnahmekriterien.
- Überprüfung der Vollständigkeit und Verständlichkeit der Inhalte.

### 6.4 Überprüfung der KI-Ergebnisse

Die KI-generierten Vorschläge wurden mit dem Lastenheft und den Praktikumsanforderungen verglichen.

Die fachlichen Anforderungen, technischen Vorschläge und Testergebnisse wurden kritisch überprüft und bei Bedarf angepasst.

Die Verantwortung für die endgültigen Inhalte und Entscheidungen liegt bei der Verfasserin.



## 7. Rahmenbedingungen und mögliche Risiken

### 7.1 Rahmenbedingungen

Bei der Entwicklung der Webanwendung werden folgende Rahmenbedingungen berücksichtigt:

- Die Anwendung ist für ein Nagelstudio mit einer Nageldesignerin vorgesehen.
- Es gibt nur einen Standort und einen Administrationszugang.
- Die Benutzeroberfläche wird in deutscher Sprache umgesetzt.
- Die Anwendung soll auf Smartphones, Tablets und PCs funktionieren.
- Die Buchung erfolgt online, die Bezahlung findet vor Ort statt.
- Die Anwendung benötigt eine Datenbank zur Speicherung und Verwaltung der Termine und Kundendaten.

### 7.2 Mögliche Risiken

| Risiko | Mögliche Auswirkung | Maßnahme |
|---|---|---|
| Doppelbuchungen | Mehrere Kunden buchen denselben Zeitraum | Verfügbarkeit vor dem Speichern erneut prüfen |
| Fehlerhafte Benutzereingaben | Buchungen können nicht korrekt verarbeitet werden | Eingaben validieren und Fehlermeldungen anzeigen |
| Datenbankfehler | Termine oder Kundendaten können verloren gehen oder nicht gespeichert werden | Datenbankzugriffe überprüfen und regelmäßige Sicherungen vorsehen |
| Unberechtigter Zugriff | Unbefugte Personen können geschützte Daten einsehen | Anmeldung und Zugriffskontrollen implementieren |
| Fehler bei der Terminberechnung | Falsche freie Zeitfenster werden angezeigt | Arbeitszeiten, Termindauer und bereits gebuchte Termine berücksichtigen |