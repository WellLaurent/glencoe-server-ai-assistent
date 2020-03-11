# Installation und Konfiguration für den On-premises-Betrieb
In den folgenden Abschnitten wird die Installation und Konfiguration von Glencoe für den On-premises-Betrieb erläutert.

Der On-premises-Betrieb und die Nutzung unterliegen individuellen Lizenzvereinbarungen.

## Voraussetzungen
### Betriebssystem
Glencoe setzt eine Linux-Distribution für die x64-Architektur voraus. Die Einrichtung und der Betrieb unter Ubuntu 18.04 LTS (*bionic*) wurde erfolgreich getestet. Im Folgenden wird die Installation und Konfiguration auf diesem Betriebssystem beschrieben. Auf anderen kompatiblen Betriebsystemen kann die Einrichtung abweichen.

Für die Installation werden root-Rechte (hier mithilfe von *sudo*) benötigt.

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

#### STMP-Server
Zum Versenden von E-Mails an Nutzer im Rahmen der lokalen Nutzerverwaltung wird ein SMTP-Server benötigt, z.B. [Postfix](http://www.postfix.org/). Die Einrichtung der hierfür benötigten Anmeldedaten wird im Abschnitt *STMP-Konfigurationsdatei* erläutert.

#### Google OAuth 2.0 API
Glencoe kann optional und zusätzlich zur lokalen Nutzerverwaltung mit E-Mail und Passwort auch die Google OAuth 2.0-API zur Authentifizierung von Nutzern einsetzen. Die Einrichtung der hierfür benötigten Anmeldedaten wird im Abschnitt *Google OAuth 2.0-Konfigurationsdatei* erläutert.

### Prozesskontrollsystem
Das Prozesskontrollsystem [supervisor](http://supervisord.org) kann eingesetzt werden, um sicher zu stellen, dass Glencoe automatisch mit dem Betriebsysstem gestartet und im Falle einer Beendigung aufgrund eines Fehlers automatisch neu gestartet wird. Dieser Dienst muss zunächst installiert werden:

	sudo apt install supervisor

Um sicherzustellen, dass der Dienst erfolgreich installiert wurde und aktiv ist, kann dieser manuell (neu-)gestartet werden:

	sudo service supervisor restart

### Solver
Die folgenden Kommandozeilenwerkzeuge werden für die Analyse von Feature-Modellen benötigt und werden als kompilierte Anwendungen für 64 Bit-Linux-Betriebssysteme mitausgeliefert:

* [clasp](https://potassco.org/clasp/)
* [microsat](https://github.com/glnc/microsat/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)
* [MiniSat](http://minisat.se/)
* [PicoSAT](http://fmv.jku.at/picosat/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [SPUR](https://github.com/ZaydH/spur)

Glencoe wird als Archivdatei ausgeliefert. Das Archiv muss zunächst entpackt werden:

	mkdir glencoe
	tar -xzf glencoe.tgz -C glencoe
	cd glencoe

Um die Werkzeuge in das Verzeichnis */usr/local/bin* zu kopieren und weitere Abhängigkeiten der Werkzeuge zu installieren, steht im Unterverzeichnis *solvers* des entpackten Archivs ein einfaches Shell-Skript zur Verfügung:

	cd solvers
	sudo sh install.sh
	cd ..

## Installation
Als Installationsverzeichnis für Glencoe wird das Verzeichnis */opt/glencoe* empfohlen. Die Anwendung muss erstmalig dorthin kopiert werden und mit Ausführrechten versehen werden:

	sudo mkdir -p /opt/glencoe
	sudo cp glencoe-server /opt/glencoe
	sudo chmod +x /opt/glencoe/glencoe-server

Soll Glencoe mit Datenbankanbindung gestartet werden, müssen die Konfigurationsdateivorlagen in das Verzeichnis */etc/glencoe* kopiert werden:

	sudo mkdir -p /etc/glencoe
	sudo cp config/postgresql.example.json /etc/glencoe/postgresql.json
	sudo cp config/couchdb.example.json /etc/glencoe/couchdb.json
	sudo cp config/redis.example.json /etc/glencoe/redis.json
	sudo cp config/smtp.example.json /etc/glencoe/smtp.json
	sudo cp config/google-oauth2.example.json /etc/glencoe/google-oauth2.json

Wird das Prozesskontrollsystem eingesetzt, muss die je nach Datenbankanbindung passende Konfigurationsdateivorlage in das Verzeichnis */etc/supervisor/conf.d* kopiert werden:

	sudo mkdir -p /etc/supervisor/conf.d
	sudo cp config/glencoe-server.conf /etc/supervisor/conf.d/glencoe-server.conf				# ohne Datenbank-Anbindung
	sudo cp config/glencoe-server-postgresql.conf /etc/supervisor/conf.f/glencoe-server.conf	# mit Anbindung an PostgreSQL
	sudo cp config/glencoe-server-couchdb.conf /etc/supervisor/conf.d/glencoe-server.conf		# mit Anbindung an CouchDB

### Lizenzdatei
Für den Betrieb von Glencoe wird eine gültige, individuelle Lizenzdatei vorausgesetzt. Diese Datei *glencoe.key* erhalten Sie unabhängig vom Installationsarchiv. Sie muss in das Verzeichnis */etc/glencoe* kopiert werden:

	sudo cp ~/glencoe.key /etc/glencoe/glencoe.key

### SSL-Schlüsselpaar
Zudem wird für den Betrieb im HTTPS-Modus ein SSL-Schlüsselpaar im PEM-Format vorausgesetzt:

[Ubuntu: Certificates](https://help.ubuntu.com/lts/serverguide/certificates-and-security.html.en)

Die zwei Zertifikatsdateien *public.pem* und *private.pem* sollten im Verzeichnis */etc/ssl* liegen.

## Ausführung ohne Prozesskontrollsystem
Um die Installation zu testen, kann Glencoe zunächst manuell (d.h. ohne Prozesskontrollsystem) gestartet werden:

	sudo ./glencoe-server
		--license config/glencoe.key
		--cert /etc/ssl/public.pem
		--key /etc/ssl/private.pem
		--postgresql /etc/glencoe/postgresql.json	# alternativ: --couchdb /etc/glencoe/couchdb.json
		--redis /etc/glencoe/redis.json
		--smtp /etc/glencoe/smtp.json
		--google /etc/glencoe/google-oauth2.json

Die folgenden Abschnitte erläutern die dargestellten Kommandozeilenargumente.

### Lizenzdatei
Beim Start von Glencoe muss in jedem Fall eine gültige Lizenzdatei angegeben werden:

	sudo ./glencoe-server --license config/glencoe.key [...]

### HTTP
Falls kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden:

	cd /opt/glencoe
	sudo ./glencoe-server [...] --http

Optional kann eine abweichende Portnummer angegeben werden:

	sudo ./glencoe-server [...] --http 8080

### HTTPS
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Der HTTP-Server dient lediglich dazu, eine explizite Anfrage an Port 80 mithilfe des HTTP-Statuscodes 301 an den HTTPS-Server umzuleiten.

Ein SSL-Schlüsselpaar im PEM-Format wird vorausgesetzt (s.o.). In diesem Modus können die Ports nicht gewählt werden.

	sudo ./glencoe-server [...]
		--cert /etc/ssl/public.pem
		--key /etc/ssl/private.pem	

### Datenbankanbindung
Soll Glencoe mit Datenbankanbindung gestartet werden, müssen zusätzlich die Kommandozeilenargumente *--postgresql* oder *--couchdb* sowie *--redis* und *--smtp* gesetzt werden. Zudem kann optional das Kommandozeilenargument *--google* gesetzt werden. Nach diesen Argumenten muss jeweils der Pfad zu einer Konfigurationsdatei angegeben werden:

	sudo ./glencoe-server [...]
		--postgresql /etc/glencoe/postgresql.json
		--redis /etc/glencoe/redis.json
		--smtp /etc/glencoe/smtp.json
		--google /etc/glencoe/google-oauth2.json

Oder mit Anbindung an CouchDB:

	sudo ./glencoe-server [...]
		--couchdb /etc/glencoe/couchdb.json
		--redis /etc/glencoe/redis.json
		--smtp /etc/glencoe/smtp.json
		--google /etc/glencoe/google-oauth2.json

#### PostgreSQL-Konfigurationsdatei
Die mit dem Argument *--postgresql* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein:

	{
		"protocol": "TCP",
		"host": "localhost",
		"port": 5432,
		"username": "<YOUR_POSTGRESQL_ACCOUNT_NAME>",
		"password": "<YOUR_POSTGRESQL_ACCOUNT_PASSWORD>"
	}

Die Werte der Eigenschaften müssen an die eigene PostgreSQL-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername und das dazugehörige Passwort eingetragen werden.

#### CouchDB-Konfigurationsdatei
Die mit dem Argument *--couchdb* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein:

	{
		"protocol": "http",
		"host": "localhost",
		"port": 5984,
		"username": "<YOUR_COUCHDB_ADMIN_ACCOUNT_NAME>",
		"password": "<YOUR_COUCHDB_ADMIN_ACCOUNT_PASSWORD>"
	}

Die Werte der Eigenschaften müssen an die eigene CouchDB-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername und das dazugehörige Passwort eingetragen werden.

#### Redis-Konfigurationsdatei
Die mit dem Argument *--redis* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein:

	{
		"host": "localhost",
		"port": 6379,
		"password": "<YOUR_REDIS_PASSWORD>"
	}

Die Werte der Eigenschaften müssen an die eigene Redis-Installation angepasst werden. Falls der Zugriff auf Redis mit einem Passwort geschützt wurde, muss es als Wert der Eigenschaft *password* eingetragen werden. Anderenfalls muss die entsprechende Zeile aus der Datei gelöscht werden.

#### STMP-Konfigurationsdatei
Die mit dem Argument *--smtp* referenzierte Datei muss eine JSON-Datei mit den folgenden Verbindungseigenschaften sein:

	{
		"from": "no-reply@<YOUR_GLENCOE_HOST>",
		"host": "<YOUR_SMTP_SERVER_HOST>",
		"port": 25,
		"username": "<YOUR_SMTP_ACCOUNT_NAME>",
		"password": "<YOUR_SMTP_ACCOUNT_PASSWORD>"
	}

Die Werte der Eigenschaften müssen an den eigenen STMP-Server angepasst werden. Falls der STMP-Server eine Authentifizierung voraussetzt, müssen die Authentifizierungsdaten als Werte der Eigenschaften *username* und *password* eingetragen werden. Anderenfalls müssen die beiden Zeilen aus der Datei gelöscht werden.

#### Google OAuth 2.0-Konfigurationsdatei
Die mit dem Argument *--google* referenzierte Konfigurationsdatei für die OAuth 2.0-API von Google muss eine JSON-Datei mit den folgenden Eigenschaften sein:

	{
		"clientID": "<YOUR_GOOGLE_CLIENT_ID>",
		"clientSecret": "<YOUR_GOOGLE_CLIENT_SECRET>",
		"callbackURL": "https://<YOUR-GLENCOE-HOST>/account/google/callback"
	}

Die Werte der Eigenschaften müssen an die eigenen Google OAuth 2.0 API-Anmeldedaten angepasst werden. Achten Sie darauf, nur die Platzhalter (inklusive der spitzen Klammern) zu ersetzen.

Um neue Anmeldedaten für die Google OAuth 2.0 API zu erstellen, benötigt man zunächst ein [Google-Konto](accounts.google.com/signup/v2/webcreateaccount). Nach Anmeldung in der [Google Developers Console](https://console.developers.google.com) muss dort zunächst ein [neues Projekt](https://console.developers.google.com/projectcreate) angelegt werden. Nach Auswahl des erstellen Projekts können die Anmeldedaten für eine [neue Google OAuth 2.0 Client-ID](https://console.developers.google.com/apis/credentials) erstellt werden:

![Google OAuth 2.0 API-Anmeldedaten](./assets/images/google-oauth2-credentials.de.png)
![Neue Google OAuth 2.0 Client-ID anlegen](./assets/images/google-oauth2-clientid.de.png)

Die Werte der Felder *clientID* (```<YOUR_GOOGLE_CLIENT_ID>```) und *clientSecret* (```<YOUR_GOOGLE_CLIENT_SECRET>```) in der o.g. Konfigurationsdatei werden zu Beginn des Erstell-Dialogs angezeigt (*Client-ID*, *Clientschlüssel*). Der Name der Client-ID (im Bild: *Release*) kann frei gewählt werden.

Der Host, auf dem Glencoe betrieben werden soll, muss in diesem Dialog zweimal eingetragen werden - einmal als *Autorisierte JavaScript-Quelle* nach dem Schema ```https://<YOUR_GLENCOE_HOST>``` und zudem als *Autorisierte Weiterleitungs-URI* nach dem Schema ```https://<YOUR_GLENCOE_HOST>/account/google/callback```.

Diese Weiterleitungs-URI muss zudem als Wert des Feldes *callbackURL* in die o.g. Konfigurationsdatei eingetragen werden.

## Ausführung mit Prozesskontrollsystem
Wurde die Anwendung in ein von der Empfehlung abweichendes Verzeichnis installiert oder eine der Konfigurations-, Lizenz- oder Zertifikatsdateien in einem abweichenden Verzeichnis abgelegt bzw. umbenannt, müssen diese Dateipfade in der Supervisor-Konfigurationsdatei */etc/supervisor/conf.d/glencoe-server.conf* zunächst angepasst werden.

Anschließend kann Glencoe auch mithilfe des Prozesskontrolsystems gestartet werden:

	sudo supervisorctl reread
	sudo supervisorctl update

## Update
Vor einem Versionsupdate müssen ggf. laufende Glencoe-Prozesse zunächst beendet werden. Anschließend kann die ausführbare Anwendung ausgetauscht und neu gestartet werden (hier mithilfe des Prozesskontrollsystem):

	sudo supervisorctl stop glencoe-server

	sudo cp glencoe-server /opt/glencoe

	sudo supervisorctl start glencoe-server

## Test
Um sicherzustellen, dass die Installation erfolgreich war, kann Glencoe nun im Web-Browser aufgerufen werden:

```https://<YOUR_GLENCOE_HOST>/webapp```
