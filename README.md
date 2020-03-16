# Einrichtung eines Entwicklungssystems
In den folgenden Abschnitten wird die Einrichtung eines Entwicklungssystems für Glencoe erläutert.

Glencoe setzt ein unixoides System (z.B. macOS, Linux oder FreeBSD) mit einer entsprechenden Shell voraus. Für die Entwicklung unter Microsoft Windows wird die Verwendung des [Windows Subsystem for Linux (WSL)](https://docs.microsoft.com/en-us/windows/wsl/install-win10) empfohlen.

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
Die Laufzeitumgebung Node.js in der Version 12 LTS muss zunächst manuell installiert werden:

[Node.js](https://nodejs.org/)

Unter Linux und WSL kann Node.js über den jeweiligen Paketmanager installiert werden:

[Installing Node.js via package manager](https://nodejs.org/en/download/package-manager)

Unter Linux und WSL (aber nicht unter macOS) muss anschließend der Installationsordner für globale npm-Pakete angepasst werden:

[Manually change npm’s default directory](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally#manually-change-npms-default-directory)

Der automatisch mitinstallierte Paketmanager npm kann anschließend auf die neueste Version aktualisiert werden:

	sudo npm update -g npm

### Datenbankanbindung
Glencoe kann mit oder ohne Datenbankanbindung gestartet werden. In der Datenbank können Nutzer und deren Feature-Modelle gespeichert werden. Als Datenbank kommt entweder das relationale DBMS PostgreSQL oder das dokumentenorientierte DBMS CouchDB in Frage.

Die Authentifizierung von Nutzern erfolgt über eine lokale Nutzerverwaltung mit E-Mail und Password oder über die Google OAuth 2.0-API. In beiden Fällen kommt zur Speicherung der Sessions der Key-Value-Store Redis zum Einsatz.

Falls keine Datenbankanbindung benötigt wird, können die folgenden Abschnitte übersprungen werden.

#### PostgreSQL
Zunächst muss PostgreSQL 12.x installiert werden:

[PostgreSQL](https://www.postgresql.org)

Anschließend sollte ein Datenbank-Nutzer mit den Rechten zum Einloggen (LOGIN) und Anlegen von Datenbanken (CREATEDB) angelegt werden, z.B. über die Web-Oberfläche pgAdmin. Eine Anleitung findet sich hier:

[pgAdmin: Login/Group Role Dialog](https://www.pgadmin.org/docs/pgadmin4/4.18/role_dialog.html)

Der Benutzername und das gewählte Passwort werden später benötigt und sollten daher notiert werden.

#### CouchDB
Zunächst muss CouchDB 2.x installiert werden:

[CouchDB: Installation](http://docs.couchdb.org/en/stable/install)

Anschließend sollte ein Datenbank-Nutzer mit Administrator-Rechten angelegt werden, z.B. über die Web-Oberfläche Fauxton. Eine Anleitung findet sich hier:

[Using Fauxton: Login/User Management](http://couchdb.apache.org/fauxton-visual-guide/#login)

Der Benutzername und das gewählte Passwort werden später benötigt und sollten daher notiert werden.

#### Redis
Redis 5.x muss installiert und ggf. konfiguriert werden:

[Redis: Quick Start](https://redis.io/topics/quickstart)

Falls der Zugriff auf Redis mit einem Passwort geschützt wurde, sollte es ebenfalls notiert werden.

### Solver
Die Installation der folgenden Solver ist nur dann erforderlich, wenn während der Entwicklung die serverseitigen Analysemöglichkeiten zur Verfügung stehen sollen:

* [clasp](https://potassco.org/clasp/)
* [microsat](https://github.com/glnc/microsat/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)
* [MiniSat](http://minisat.se/)
* [PicoSAT](http://fmv.jku.at/picosat/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [SPUR](https://github.com/ZaydH/spur)

Je nach Betriebssystem bzw. Distribution können die Solver als Binärpakete über ein Paketverwaltungsysteme (z.B. apt, Homebrew, MacPorts, pkg) installiert werden oder sie müssen zunächst aus den Quellen kompiliert werden.

Im Repository *glencoe-solvers* stehen Shell-Skripte zur Verfügung, welche die Solver aus den Quellen kompilieren, im Verzeichnis */usr/local/bin* installieren und die Installation testen:

	cd glencoe-solvers
	sudo sh build.sh
	sudo sh install.sh
	sh test.sh
	cd ..

Der Kompilieren wurde nur unter Ubuntu 16.04 LTS (*xenial*) getestet. Die kompilierten Anwendungen sind aber auch auf anderen 64 Bit-Linux-Betriebssystemen ausführbar.

## Build-Prozess
Die zentralen Build-Skripte sind in der Datei *glencoe-server/package.json* enthalten. Um sie ausführen zu können, muss zunächst in das Verzeichnis gewechselt werden:

	cd glencoe-server

**Wichtiger Hinweis:** Die folgenden Build-Skripte sollen *ohne sudo-Rechte* ausgeführt werden. Sollte es bei der Ausführung zu `EACCES`-Fehlern kommen, muss zunächst die Anleitung [Resolving EACCES permissions errors when installing packages globally](https://docs.npmjs.com/resolving-eacces-permissions-errors-when-installing-packages-globally#manually-change-npms-default-directory) angewendet werden.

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
Soll Glencoe mit Datenbankanbindung gestartet werden, müssen zusätzlich die Kommandozeilenargumente *--postgresql* oder *--couchdb* sowie *--redis* und *--smtp* gesetzt werden. Zudem kann optional das Kommandozeilenargument *--google* gesetzt werden. Nach diesen Argumenten muss jeweils der Pfad zu einer Konfigurationsdatei angegeben werden:

	node build/Glencoe.js [...]
		--postgresql config/postgresql.debug.json
		--redis config/redis.debug.json
		--smtp config/smtp.debug.json
		--google config/google-oauth2.debug.json

Oder mit Anbindung an CouchDB:

	node build/Glencoe.js [...]
		--couchdb config/couchdb.debug.json
		--redis config/redis.debug.json
		--smtp config/smtp.debug.json
		--google config/google-oauth2.debug.json

Alternativ kann auch eines der Build-Skripte *start:postgresql* bzw. *start:couchdb* verwendet werden. Es startet Glencoe mit der jeweiligen Datenbankanbindung im HTTP-Modus an Port 8080:

	npm run start:postgresql

bzw.

	npm run start:couchdb

#### PostgreSQL-Konfigurationsdatei
Die mit dem Argument *--postgresql* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/postgresql.debug.json*:

	{
		"protocol": "TCP",
		"host": "localhost",
		"port": 5432,
		"username": "glencoe-server",
		"password": "XWoqwZziqS5E"
	}

Die Werte der Eigenschaften müssen an die eigene PostgreSQL-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername und das dazugehörige Passwort eingetragen werden.

#### CouchDB-Konfigurationsdatei
Die mit dem Argument *--couchdb* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/couchdb.debug.json*:

	{
		"protocol": "http",
		"host": "localhost",
		"port": 5984,
		"username": "glencoe-server",
		"password": "g4NuVX02eJRO37xI"
	}

Die Werte der Eigenschaften müssen an die eigene CouchDB-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername und das dazugehörige Passwort eingetragen werden.

#### Redis-Konfigurationsdatei
Die mit dem Argument *--redis* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/redis.debug.json*:

	{
		"host": "localhost",
		"port": 6379
	}

Die Werte der Eigenschaften müssen an die eigene Redis-Installation angepasst werden. Falls der Zugriff auf Redis mit einem Passwort geschützt wurde, muss es als Wert der zusätzlichen Eigenschaft *password* eingetragen werden:

	{
		"host": "localhost",
		"port": 6379,
		"password": "<YOUR_REDIS_PASSWORD>"
	}

#### STMP-Konfigurationsdatei
Die mit dem Argument *--smtp* referenzierte Konfigurationsdatei für den STMP-Server findet sich unter *glencoe-server/config/smtp.debug.json*. Eine Anpassung ist nicht nötig.

#### Google OAuth 2.0-Konfigurationsdatei
Die mit dem Argument *--google* referenzierte Konfigurationsdatei für die OAuth 2.0-API von Google findet sich unter *glencoe-server/config/google-oauth2.debug.json*. Eine Anpassung ist nicht nötig.
