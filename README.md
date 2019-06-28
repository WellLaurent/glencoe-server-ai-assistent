# Einrichtung eines Entwicklungssystems
In den folgenden Abschnitten wird die Einrichtung eines Entwicklungssystems für Glencoe erläutert.

Die vorliegende Beschreibung und der Build-Prozess gehen von einer unixoiden Shell aus. Für die Entwicklung unter Microsoft Windows können dazu die folgenden Anwendungen eingesetzt werden:
* [Windows Subsystem for Linux](https://docs.microsoft.com/en-us/windows/wsl/install-win10)
* [Cygwin](https://www.cygwin.com/)
* [Git BASH](https://gitforwindows.org/)

## Repositories
Die vier Git-Repositories *glencoe-lib*, *glencoe-md*, *glencoe-webapp* und *glencoe-server* müssen jeweils in ein gleichlautendes Verzeichnis geklont werden. Diese vier Verzeichnisse müssen in einem beliebigen Verzeichnis (hier: *~/glencoe*) zusammengefasst werden:

	mkdir ~/glencoe
	cd ~/glencoe
	git clone https://github.com/glnc/glencoe-lib.git
	git clone https://github.com/glnc/glencoe-md.git
	git clone https://github.com/glnc/glencoe-webapp.git
	git clone https://github.com/glnc/glencoe-server.git

Darüber hinaus gibt es weitere Git-Repositories, die zum Erstellen von Glencoe aber nicht benötigt werden:

* https://github.com/glnc/glencoe-models.git: Eine Sammlung von Feature-Modellen
* https://github.com/glnc/glencoe-solvers.git: Die von *glencoe-server* vorausgesetzten Kommandozeilenwerkzeuge für die Analyse von Feature-Modellen
* https://github.com/glnc/glencoe-keygen.git: Ein Kommandozeilenwerkzeug zur Erstellung von Lizenzschlüsseldateien für *glencoe-server*

### Studentische Projekte

Studierende der Hochschule Trier arbeiten auf einem separaten Git-Server (https://gitlab.rlp.net). Die Pfade zu den Git-Repositories müssen beim initialen Klonen dementsprechend angepasst werden:

	git clone https://gitlab.rlp.net/glencoe/glencoe-lib.git
	git clone https://gitlab.rlp.net/glencoe/glencoe-md.git
	git clone https://gitlab.rlp.net/glencoe/glencoe-webapp.git
	git clone https://gitlab.rlp.net/glencoe/glencoe-server.git

Bei jedem Release wird der master-Branch auf GitHub mit dem master-Branch auf gitlab.rlp.net synchronisiert. Neue Feature-Branches sollten daher stets vom master-Branch abzweigen.

## Voraussetzungen
### Laufzeitumgebung
Die Laufzeitumgebung Node.js in der Version 10.15.x LTS muss zunächst manuell installiert werden:

[Node.js](https://nodejs.org/)

Der automatisch mitinstallierte Paketmanager npm sollte anschließend auf die neueste Version aktualisiert werden:

	npm update -g npm

### Datenbankanbindung
Glencoe kann mit oder ohne Datenbankanbindung gestartet werden. In der Datenbank können Nutzer und deren Feature-Modelle gespeichert werden. Die Authentifizierung von Nutzern erfolgt entweder über eine lokale Nutzerverwaltung mit E-Mail und Password oder über die Google OAuth 2.0-API.

Soll die Datenbankanbindung eingesetzt werden, müssen die folgenden Komponenten installiert und konfiguriert werden:

#### CouchDB
Zunächst muss die dokumentenorientierte Datenbank CouchDB 2.x installiert werden:

[CouchDB: Installation](http://docs.couchdb.org/en/stable/install)

Je nach Installationsart wird automatisch ein Datenbank-Administrator mit dem Benutzernamen *admin* angelegt. Falls nicht, muss der Datenbank-Administrator manuell angelegt werden, z.B. über die Web-Oberfläche Fauxton. Eine Anleitung findet sich hier:

[Using Fauxton: Login/User Management](http://couchdb.apache.org/fauxton-visual-guide/#login)

Der Benutzername und das gewählte Passwort werden später benötigt und sollten daher notiert werden.

#### Redis
Zur Speicherung von Sessions kommt der Key-Value-Store Redis 4.x zum Einsatz. Dieser muss installiert und ggf. konfiguriert werden:

[Redis: Quick Start](https://redis.io/topics/quickstart)

Falls der Zugriff auf Redis mit einem Passwort geschützt wurde, sollte es ebenfalls notiert werden.

**Wichtiger Hinweis**: Redis ist lediglich auf unixoiden Betriebssystemen verfügbar. Soll die Datenbankanbindung eingesetzt werden, ist die Entwicklung auf Microsoft Windows ausgeschlossen.

### Solver
Die Installation der folgenden Solver ist nur dann erforderlich, wenn während der Entwicklung die serverseitigen Analysemöglichkeiten zur Verfügung stehen sollen:

* [clasp](https://potassco.org/clasp/)
* [microsat](https://github.com/glnc/microsat/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)
* [MiniSat](http://minisat.se/)
* [PicoSAT](http://fmv.jku.at/picosat/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)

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

### Bereinigung des Projektverzeichnis
	npm run clean

### Download aller Entwicklungs- und Laufzeitabhängigkeiten
	npm install

### Aktualisierung aller Entwicklungs- und Laufzeitabhängigkeiten
	npm run update

### Erstellung eines ESLint-Reports
	npm run lint

### Ausführung der Unit-Tests
	npm run test

### Erstellung eines Debug-Builds
	npm run debug

* ESLint-Report
* Keine Unit-Tests
* JavaScript- und CSS-Dateien werden nicht minifiziert

### Erstellung eines Release-Builds
	npm run build

* ESLint-Report
* Keine Unit-Tests
* Minifizierte JavaScript- und CSS-Dateien

Der so erzeugte Debug- bzw. Release-Build liegt anschließend im Verzeichnis *glencoe-server/build*.

### Erstellung eines binären Installationsarchivs
	npm run pkg

* Unit-Tests
* Release-Build

Das so erzeugte Installationsarchiv liegt anschließend im Verzeichnis *glencoe-server/pkg*.

## Ausführung
Durch Angabe des Kommandozeilenarguments *--help* kann eine vollständige Liste der Kommandozeilenargumente angezeigt werden:

	node build/Glencoe.js --help

### Lizenzdatei
Beim Start von Glencoe muss in jedem Fall eine gültige Lizenzdatei angegeben werden:

	node build/Glencoe.js --license config/glencoe.key [...]

Eine gültige Lizendatei findet sich unter *glencoe-server/config/glencoe.key*.

### HTTP
Falls zu Debug-Zwecken die Kommunikation zwischen der Web-Anwendung und dem Server nicht verschlüsselt werden soll oder kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden:

	node build/Glencoe.js [...] --http

Optional kann eine abweichende Portnummer angegeben werden:

	node build/Glencoe.js [...] --http 8080

Um die Ausführung im HTTP-Modus zu vereinfachen kann auch das Build-Skript *start* verwendet werden. Es startet Glencoe im HTTP-Modus an Port 8080:

	npm start

### HTTPS
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Der HTTP-Server dient lediglich dazu, eine explizite Anfrage an Port 80 mithilfe des HTTP-Statuscodes 301 an den HTTPS-Server umzuleiten. In diesem Modus können die Ports nicht gewählt werden.

Ein SSL-Schlüsselpaar im PEM-Format wird vorausgesetzt:

	node build/Glencoe.js [...]
		--cert /etc/ssl/public.pem
		--key /etc/ssl/private.pem

### Datenbankanbindung
Soll Glencoe mit Datenbankanbindung gestartet werden, müssen zusätzlich die Kommandozeilenargumente *--couch*, *--redis* und *--smtp* gesetzt werden. Zudem kann optional das Kommandozeilenargument *--google* gesetzt werden. Nach diesen Argumenten muss jeweils der Pfad zu einer Konfigurationsdatei angegeben werden:

	node build/Glencoe.js [...]
		--couch config/couchdb.debug.json
		--redis config/redis.debug.json
		--smtp config/smtp.debug.json
		--google config/google-oauth2.debug.json

Alternativ kann auch das Build-Skript *start:db* verwendet werden. Es startet Glencoe mit Datenbankanbindung im HTTP-Modus an Port 8080:

	npm run start:db

#### CouchDB-Konfigurationsdatei
Die mit dem Argument *--couch* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/couchdb.debug.json*:

	{
		"protocol": "http",
		"host": "localhost",
		"port": 5984,
		"username": "glencoe-server",
		"password": "g4NuVX02eJRO37xI"
	}

Die Werte der Eigenschaften müssen an die eigene CouchDB-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername für den Server-Administrator und das dazugehörige Passwort eingetragen werden.

#### Redis-Konfigurationsdatei
Die mit dem Argument *--redis* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/redis.debug.json*:

	{
		"host": "localhost",
		"port": 6379
	}

Die Werte der Eigenschaften müssen an die eigene Redis-Installation angepasst werden. Falls der Zugriff auf Redis mit einem Passwort geschützt wurde, muss es als Wert der zusätzlichen Eigenschaft *pass* eingetragen werden:

	{
		"host": "localhost",
		"port": 6379,
		"pass": "<YOUR_REDIS_PASSWORD>"
	}

#### STMP-Konfigurationsdatei
Die mit dem Argument *--smtp* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/smtp.debug.json*:

	{
		"from": "no-reply@glencoe.hochschule-trier.de",
		"host": "smtp.mailtrap.io",
		"port": 2525,
		"username": "a615ec167baa48",
		"password": "25001944dd6568"
	}

Eine Anpassung ist nur dann notwendig, falls das Versenden von E-Mails im Rahmen der Benutzerverwaltung verändert oder ergänzt werden soll. Dann empfiehlt es sich, einen eigenen Account unter https://mailtrap.io einzurichten und die dazugehörigen Verbindungseigenschaften in die Datei einzutragen.

#### Google OAuth 2.0-Konfigurationsdatei
Die mit dem Argument *--google* referenzierte Konfigurationsdatei für die OAuth 2.0-API von Google findet sich unter *glencoe-server/config/google-oauth2.debug.json*. Eine Anpassung ist nicht nötig.
