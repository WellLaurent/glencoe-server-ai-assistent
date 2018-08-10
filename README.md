# Glencoe - Specification, Visualization and Formal Analysis of Product Lines
In den folgenden Abschnitten wird die Einrichtung eines Systems zur Weiterentwicklung von Glencoe erläutert.

Die vorliegende Beschreibung und der Build-Prozess gehen von einer unixoiden Shell aus. Für die Entwicklung unter Microsoft Windows können dazu die folgenden Tools eingesetzt werden:
* [Cygwin](https://www.cygwin.com/)
* [Git BASH](https://gitforwindows.org/)
* [Windows Subsystem for Linux](https://docs.microsoft.com/en-us/windows/wsl/install-win10)

## Repositories
Die vier Git-Repositories *glencoe-lib*, *glencoe-webapp*, *glencoe-solvers* und *glencoe-server* müssen jeweils in einen gleichlautenden Ordner geklont werden. Diese vier Ordner müssen in einem beliebigen Verzeichnis (hier: *~/glencoe*) zusammengefasst werden:

	mkdir ~/glencoe
	cd ~/glencoe
	git clone https://github.com/cbettinger/glencoe-lib.git
	git clone https://github.com/cbettinger/glencoe-webapp.git
	git clone https://github.com/cbettinger/glencoe-server.git
	git clone https://github.com/cbettinger/glencoe-solvers.git

## Voraussetzungen
### Laufzeitumgebung
Die Laufzeitumgebung Node.js in der Version 8.x LTS muss zunächst manuell installiert werden:

[Node.js](https://nodejs.org/)

Der automatisch mitinstallierte Paketmanager npm sollte anschließend auf die neueste Version aktualisiert werden:

	npm update -g npm

### Datenbank
Glencoe kann mit oder ohne Datenbankanbindung gestartet werden. In der Datenbank können Nutzer und deren Feature-Modelle gespeichert werden. Glencoe setzt zur Authentifizierung von Nutzern die Google OAuth 2.0 API ein. Die Einrichtung der hierfür benötigten Anmeldedaten wird im Abschnitt *Google OAuth 2.0-Konfigurationsdatei* erläutert.

Soll die Datenbankanbindung eingesetzt werden, muss die dokumentenorientierte Datenbank CouchDB 2.x zunächst installiert werden:

[CouchDB: Installation](http://docs.couchdb.org/en/stable/install)

Je nach Installationsart wird automatisch ein Datenbank-Administrator mit dem Benutzernamen *admin* angelegt. Falls nicht, muss der Datenbank-Administrator manuell angelegt werden, z.B. über die Web-Oberfläche Fauxton. Eine Anleitung findet sich hier:

[Using Fauxton: Login/User Management](http://couchdb.apache.org/fauxton-visual-guide/#login)

Der Benutzername (Standard: *admin*) und das gewählte Passwort werden später benötigt und sollten daher notiert werden.

### Solver
Die Installation der folgenden Solver ist nur dann erforderlich, wenn während der Entwicklung die serverseitigen Analysemöglichkeiten zur Verfügung stehen sollen:

* [PicoSAT](http://fmv.jku.at/picosat/)
* [MiniSat](http://minisat.se/)
* [MapleCOMSPS](https://sites.google.com/a/gsd.uwaterloo.ca/maplesat/)
* [Glucose](http://www.labri.fr/perso/lsimon/glucose/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [clasp](https://potassco.org/clasp/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)

Die Solver stehen teilweise nur für unixoide Betriebsyssteme zur Verfügung. Je nach Betriebssystem bzw. Distribution können sie als Binärpakete über ein Paketverwaltungsysteme (z.B. APT, Homebrew, MacPorts) installiert werden oder sie müssen zunächst aus den Quellen kompiliert werden.

Im Repository *glencoe-solvers* stehen Shell-Skripte zur Verfügung, welche die Solver aus den Quellen kompilieren, im Verzeichnis */usr/local/bin* installieren und die Installation testen:

	cd glencoe-solvers
	sudo sh build.sh
	sudo sh install.sh
	sh test.sh
	cd ..

Der Kompilieren ist nur unter Ubuntu 16.04 LTS (*xenial*) möglich. Die kompilierten Anwendungen sind aber auch auf anderen 64 Bit-Linux-Betriebssystemen ausführbar.

## Build-Prozess
Die zentralen Build-Skripte sind in der Datei *glencoe-server/package.json* enthalten. Um sie ausführen zu können, muss zunächst in das Verzeichnis gewechselt werden:

	cd glencoe-server

### Bereinigung der Projektordner
	npm run clean

### Aktualisierung aller Entwicklungs- und Laufzeitabhängigkeiten
	npm run update

### Erstellung eines ESLint-Reports
	npm run lint

### Ausführung der Unit-Tests
	npm run test

### Erstellung eines Debug-Builds
* JavaScript- und CSS-Dateien werden nicht minifiziert
* ESLint-Report
* Keine Unit-Tests

	npm run debug

### Erstellung eines Release-Builds
* Minifizierte JavaScript- und CSS-Dateien
* ESLint-Report
* Unit-Tests

	npm run build

Der so erzeugte Debug- bzw. Release-Build liegt anschließend im Unterordner *glencoe-server/dist*.

### Erstellung eines binären Installationspaketes
	npm run pkg

### Aktualisierung der Version auf dem Produktiv-System *glencoe.hochschule-trier.de*
	sudo npm run upgrade

## Ausführung
Durch Angabe des Kommandozeilenarguments *--help* kann eine vollständige Liste der Kommandozeilenargumente angezeigt werden:

	node dist/Glencoe.js --help

### HTTP
Falls zu Debug-Zwecken die Kommunikation zwischen der Web-Anwendung und dem Server nicht verschlüsselt werden soll oder kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden. In diesem Modus wird nur ein Prozess gestartet:

	node dist/Glencoe.js --http

Optional kann eine abweichende Portnummer angegeben werden:

	node dist/Glencoe.js --http 8080

Um die Ausführung im HTTP-Modus zu vereinfachen kann auch das Build-Skript *start* verwendet werden. Es startet Glencoe im HTTP-Modus an Port 8080:

	npm start

### HTTPS
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Der HTTP-Server dient lediglich dazu, eine explizite Anfrage an Port 80 mithilfe des HTTP-Statuscodes 301 an den HTTPS-Server umzuleiten.

Ein SSL-Schlüsselpaar im PEM-Format wird vorausgesetzt.

In diesem Modus können die Ports nicht gewählt werden und es werden so viele Prozesse gestartet, wie CPU-Kerne vorhanden sind:

	node dist/Glencoe.js
		--cert /etc/ssl/public.pem
		--key /etc/ssl/private.pem

Auf dem Produktiv-System *glencoe.hochschule-trier.de* liegen zwei Zertifikatsdateien */etc/cacert/glencoe/bundle.pem* und */etc/cacert/glencoe/privkey.pem* bereit.

### Datenbankanbindung
Soll Glencoe mit Datenbankanbindung gestartet werden, müssen zusätzlich die Kommandozeilenargumente *--couch* und *--google* gesetzt werden. Nach diesen Argumenten muss jeweils der Pfad zu einer Konfigurationsdatei angegeben werden:

	node dist/Glencoe.js [...]
		--couch config/couchdb.debug.json
		--google config/google-oauth2.debug.json

Alternativ kann auch das Build-Skript *start:db* verwendet werden. Es startet Glencoe mit Datenbankanbindung im HTTP-Modus an Port 8080:

	npm run start:db

#### CouchDB-Konfigurationsdatei
Die mit dem Argument *--couch* referenzierte Datei muss eine JSON-Datei mit den folgenden Datenbankverbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/couchdb.debug.json*:

	{
		"protocol": "http",
		"host": "localhost",
		"port": 5984,
		"username": "glencoe-server",
		"password": "g4NuVX02eJRO37xI"
	}

Die Werte der Eigenschaften müssen an die eigene CouchDB-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername für den Server-Administrator und das dazugehörige Passwort eingetragen werden.

Auf dem Produktiv-System *glencoe.hochschule-trier.de* liegt eine Konfigurationsdatei im Ordner */etc/glencoe* bereit.

#### Google OAuth 2.0-Konfigurationsdatei
Die mit dem Argument *--google* referenzierte Konfigurationsdatei für die OAuth 2.0-API von Google liegt im Ordner *glencoe-server/config/google-oauth2.debug.json*. Eine Anpassung ist nicht nötig.

Auf dem Produktiv-System *glencoe.hochschule-trier.de* liegt eine Konfigurationsdatei im Ordner */etc/glencoe* bereit.
