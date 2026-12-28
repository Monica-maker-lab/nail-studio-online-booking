# Monicas Nagelstudio – Online-Terminbuchung

## 1. Projektbeschreibung

Dieses Projekt ist eine Webanwendung zur Online-Terminbuchung für Monicas Nagelstudio. Kunden können Dienstleistungen ansehen, freie Termine auswählen und online buchen.

Die Nageldesignerin kann Termine und Kundendaten verwalten und Dienstleistungen, Arbeitszeiten sowie gesperrte Zeiträume bearbeiten.

Das Projekt wurde im Rahmen des Moduls Webengineering an der Hochschule Niederrhein entwickelt.

## 2. Funktionen

### Kundenbereich
- Dienstleistungen mit Preis und Dauer anzeigen.
- Verfügbare Termine auswählen.
- Termine ohne Kundenkonto buchen.
- Buchungen mit einem Buchungscode bestätigen.
- Termine innerhalb der erlaubten Frist stornieren.
- Kundenkonto registrieren und anmelden.
- Eigene Termine und deren Status einsehen.
- Besuchszähler und Belohnungen des Treueprogramms einsehen.
- Verfügbare Belohnungen bei einer Buchung einlösen.

### Administrationsbereich
- Geschützte Anmeldung.
- Termine und Buchungsstatus verwalten.
- Termine stornieren.
- Dienstleistungen erstellen, bearbeiten und deaktivieren.
- Arbeitszeiten pro Wochentag verwalten.
- Gesperrte Zeiträume hinzufügen und entfernen.
- Kunden und deren Besuchszähler anzeigen.
- Verfügbare und eingelöste Belohnungen einsehen.

### Treueprogramm
- Bei jedem fünften, fünfzehnten, fünfundzwanzigsten usw. bezahlten Besuch: 10 % Rabatt.
- Bei jedem zehnten, zwanzigsten, dreißigsten usw. bezahlten Besuch: eine kostenlose Dienstleistung bis zu 40 €.
- Kostenlose Dienstleistungen zählen nicht als bezahlter Besuch.
- Stornierte und nicht wahrgenommene Termine werden nicht gezählt.

## 3. Verwendete Technologien

| Technologie | Verwendung |
|---|---|
| HTML | Struktur der Webseiten |
| CSS | Gestaltung und responsive Darstellung |
| JavaScript | Interaktionen im Browser |
| Node.js | Serverseitige Ausführung |
| Express | HTTP-Server und API-Routen |
| PostgreSQL | Relationale Datenbank |
| pg | Verbindung zwischen Node.js und PostgreSQL |
| Luxon | Verarbeitung von Datum und Uhrzeit |
| bcryptjs | Passwort-Hashing |
| express-session | Verwaltung von Sitzungen |
| node:test | Automatisierte Tests |

## 4. Projektstruktur

```text
nail-studio-online-booking/
│
├── db/
│   ├── 01_schema.sql
│   └── 02_seed.sql
│
├── public/
│   ├── index.html
│   ├── termin.html
│   ├── buchen.html
│   ├── bestaetigung.html
│   ├── stornieren.html
│   ├── registrieren.html
│   ├── login.html
│   ├── meine-termine.html
│   ├── admin-login.html
│   ├── admin.html
│   ├── style.css
│   └── JavaScript-Dateien
│
├── server/
│   ├── app.js
│   ├── db.js
│   ├── config.js
│   ├── messages.js
│   ├── logic/
│   │   ├── bookingCode.js
│   │   ├── rewards.js
│   │   ├── slots.js
│   │   └── validation.js
│   └── routes/
│
├── tests/
├── start.ps1
├── package.json
├── package-lock.json
├── PFLICHTENHEFT.md
├── KI-NUTZUNG.md
├── TESTPROTOKOLL.md
└── README.md
```

## 5. Voraussetzungen

Für die lokale Installation werden benötigt:

- Node.js und npm
- PostgreSQL
- Git

## 6. Installation und Konfiguration

### Schritt 1: Repository herunterladen

```bash
git clone https://github.com/Monica-maker-lab/nail-studio-online-booking.git
cd nail-studio-online-booking
```

### Schritt 2: Abhängigkeiten installieren

```bash
npm install
```

### Schritt 3: PostgreSQL-Datenbank erstellen

Eine PostgreSQL-Datenbank mit dem Namen `nagelstudio` und einen passenden Datenbankbenutzer anlegen.

Beispiel für die SQL-Befehle in PostgreSQL:

```sql
CREATE USER nagel WITH PASSWORD 'EIN_EIGENES_PASSWORT';
CREATE DATABASE nagelstudio OWNER nagel;
```

### Schritt 4: Datenbankstruktur und Anfangsdaten einrichten

Die SQL-Dateien müssen in dieser Reihenfolge ausgeführt werden:

```bash
psql -U nagel -d nagelstudio -f db/01_schema.sql
psql -U nagel -d nagelstudio -f db/02_seed.sql
```

`01_schema.sql` erstellt die Tabellen. `02_seed.sql` fügt die anfänglichen Dienstleistungen und Arbeitszeiten ein.

Diese Schritte sind nur bei einer neuen, noch nicht eingerichteten Datenbank erforderlich.

### Schritt 5: Datenbankverbindung konfigurieren

Die Anwendung verwendet die Umgebungsvariable `DATABASE_URL`.

Beispiel in PowerShell:

```powershell
$env:DATABASE_URL = "postgres://nagel:EIN_EIGENES_PASSWORT@localhost:5432/nagelstudio"
```

Für die lokale Konfiguration können zusätzlich die Variablen `STUDIO_ADRESSE` und `STUDIO_TELEFON` gesetzt werden.

Die lokale Datei `local.ps1` enthält persönliche Konfigurationen und darf nicht in das Git-Repository hochgeladen werden.

## 7. Anwendung starten

### Windows-Entwicklungsumgebung

Wenn PostgreSQL und Node.js entsprechend der lokalen Projektkonfiguration installiert sind:

```powershell
.\start.ps1
```

Alternativ kann der Server nach dem Setzen der Umgebungsvariablen gestartet werden:

```bash
npm start
```

Die Anwendung ist anschließend lokal erreichbar unter:

http://localhost:3000

Der Server verwendet Port 3000.

## 8. Automatisierte Tests

Die Tests werden mit dem integrierten Node.js-Test-Runner ausgeführt:

```bash
npm test
```

Die Tests überprüfen unter anderem:

- Berechnung der Belohnungen bei verschiedenen Besuchszahlen.
- Validierung der Buchungsdaten.
- Prüfung der Datenschutzbestätigung.
- Berechnung verfügbarer Termine.
- Verhinderung von Terminüberschneidungen.
- Berücksichtigung gesperrter Zeiträume.

Zum Zeitpunkt der Dokumentation waren 11 automatisierte Tests erfolgreich.

Die einzelnen Testfälle und Ergebnisse werden im `TESTPROTOKOLL.md` dokumentiert.

## 9. Projektdokumentation

Weitere Informationen befinden sich in folgenden Dateien:

- `PFLICHTENHEFT.md`: Technisches Umsetzungskonzept, Testkonzept und Abnahmekriterien.
- `KI-NUTZUNG.md`: Dokumentation der verwendeten KI-Werkzeuge und deren Überprüfung.
- `TESTPROTOKOLL.md`: Durchgeführte Tests und Testergebnisse.

## 10. Projektstatus

Die Webanwendung wurde im Rahmen des Praktikums 3 implementiert und getestet. Sie dient als studentisches Projekt zur Demonstration einer Online-Terminbuchung mit Kunden- und Administrationsbereich.
