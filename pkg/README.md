# Glencoe - Specification, Visualization and Formal Analysis of Product Lines
In den folgenden Abschnitten wird die Installation und Konfiguration von Glencoe für den On-premise-Betrieb erläutert.

Der On-premise-Betrieb und die Nutzung unterliegen individuellen Lizenzvereinbarungen.

## Voraussetzungen
### Betriebssystem
Glencoe setzt eine Linux-Distribution für die x64-Architektur voraus. Die Einrichtung und der Betrieb unter Ubuntu 16.04 LTS (*xenial*) sowie unter Ubuntu 18.04 LTS (*bionic*) wurde erfolgreich getestet. Im Folgenden wird die Installation und Konfiguration unter diesen Ubuntu-Versionen beschrieben. Auf anderen kompatiblen Betriebsystemen kann die Einrichtung abweichen.

Für die Installation werden root-Rechte (z.B. mithilfe von *sudo*) benötigt.

### Datenbank
Glencoe kann mit oder ohne Datenbankanbindung gestartet werden. In der Datenbank können Nutzer und deren Feature-Modelle gespeichert werden. Glencoe setzt zur Authentifizierung von Nutzern die Google OAuth 2.0 API ein. Die Einrichtung der hierfür benötigten Anmeldedaten wird im Abschnitt *Google OAuth 2.0-Konfigurationsdatei* erläutert.

Soll die Datenbankanbindung eingesetzt werden, muss die Datenbank zunächst installiert werden:

[CouchDB 2.x](http://couchdb.apache.org/)

Anschließend muss ein Server-Administrator angelegt werden, z.B. über die Web-Oberfläche Fauxton. Eine Anleitung findet sich hier:

[Using Fauxton: Login/User Management](http://couchdb.apache.org/fauxton-visual-guide/#login)

Der Benutzername (z.B. *glencoe-server*) und das Passwort werden später benötigt und sollten daher notiert werden.

### Solver
Die folgenden Kommandozeilenwerkzeuge werden für die Analyse von Feature-Modellen benötigt und werden als kompilierte Anwendungen für 64 Bit-Linux-Betriebssysteme mitausgeliefert:

* [PicoSAT](http://fmv.jku.at/picosat/)
* [MiniSat](http://minisat.se/)
* [MapleCOMSPS](https://sites.google.com/a/gsd.uwaterloo.ca/maplesat/)
* [Glucose](http://www.labri.fr/perso/lsimon/glucose/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [clasp](https://potassco.org/clasp/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)

Glencoe wird als tar.gz-Archiv ausgeliefert. Das Archiv muss zunächst entpackt werden:

	tar -zxvf glencoe-server.tar.gz
	cd glencoe-server

Um die Werkzeuge in das Verzeichnis */usr/local/bin* zu kopieren und weitere Abhängigkeiten der Werkzeuge zu installieren, steht im Verzeichnis *solvers* des entpackten Archivs ein einfaches Shell-Skript zur Verfügung:

	cd solvers
	sudo sh install.sh
	cd ..

### Prozesskontrollsystem
Auf einem Produktiv-Server kann das Prozesskontrollsystem [supervisor](http://supervisord.org) eingesetzt werden, um sicher zu stellen, dass Glencoe automatisch mit dem Betriebsysstem gestartet wird und im Falle einer Beendigung aufgrund eines Fehlers automatisch neu gestartet wird. Dieser Dienst muss zunächst installiert werden:

	sudo apt install supervisor

Um sicherzustellen, dass der Dienst erfolgreich installiert wurde und aktiv ist, kann dieser manuell (neu-)gestartet werden:

	sudo service supervisor restart

## Installation
Als Installationsverzeichnis für Glencoe wird das Verzeichnis */opt/glencoe* empfohlen. Die Anwendung muss erstmalig dorthin kopiert werden und mit Ausführrechten versehen werden werden:

	sudo mkdir -p /opt/glencoe
	sudo cp glencoe-server /opt/glencoe
	sudo chmod +x /opt/glencoe/glencoe-server

Soll Glencoe mit Datenbankanbindung gestartet werden, müssen die Datenbank-Konfigurationsdateivorlagen in das Verzeichnis */etc/glencoe* kopiert werden:

	sudo mkdir -p /etc/glencoe
	sudo cp config/couchdb.example.json /etc/glencoe/couchdb.json
	sudo cp config/google-oauth2.example.json /etc/glencoe/google-oauth2.json

Wird das Prozesskontrollsystem eingesetzt, muss dessen Konfigurationsdateivorlage in das Verzeichnis */etc/supervisor/conf.d* kopiert werden:

	sudo mkdir -p /etc/supervisor/conf.d
	sudo cp config/glencoe-server.conf /etc/supervisor/conf.d

Zudem wird für den Betrieb im HTTPS-Modus ein SSL-Schlüsselpaar im PEM-Format vorausgesetzt:

[Ubuntu: Certificates](https://help.ubuntu.com/lts/serverguide/certificates-and-security.html.en)

Die zwei Zertifikatsdateien *public.pem* und *private.pem* sollten im Ordner */etc/ssl* liegen.

## Ausführung ohne Prozesskontrollsystem
Um die Installation zu testen, kann Glencoe zunächst manuell (d.h. ohne Prozesskontrollsystem) gestartet werden.

### HTTP
Falls kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden. In diesem Modus wird nur ein Prozess gestartet:

	./glencoe-server --http

Optional kann eine abweichende Portnummer angegeben werden:

	./glencoe-server --http 8080

### HTTPS
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Der HTTP-Server dient lediglich dazu, eine explizite Anfrage an Port 80 mithilfe des HTTP-Statuscodes 301 an den HTTPS-Server umzuleiten.

Ein SSL-Schlüsselpaar im PEM-Format wird vorausgesetzt (s.o.).

In diesem Modus können die Ports nicht gewählt werden und es werden so viele Prozesse gestartet, wie CPU-Kerne vorhanden sind:

	./glencoe-server
		--cert /etc/ssl/public.pem
		--key /etc/ssl/private.pem

### Datenbankanbindung
Soll Glencoe mit Datenbankanbindung gestartet werden, müssen zusätzlich die Kommandozeilenargumente *--couch* und *--google* gesetzt werden werden. Nach diesen Argumenten muss jeweils der Pfad zu einer Konfigurationsdatei angegeben werden:

	./glencoe-server [...]
		--couch /etc/glencoe/couchdb.json
		--google /etc/glencoe/google-oauth2.json

#### CouchDB-Konfigurationsdatei
Die mit dem Argument *--couch* referenzierte Datei muss eine JSON-Datei mit den folgenden Datenbankverbindungseigenschaften sein:

	{
		"protocol": "http",
		"host": "localhost",
		"port": 5984,
		"username": "<YOUR_COUCHDB_ADMIN_ACCOUNT_NAME>",
		"password": "<YOUR_COUCHDB_ADMIN_ACCOUNT_PASSWORD>"
	}

Die Werte der Eigenschaften müssen an die eigene CouchDB-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername für den Server-Administrator und das dazugehörige Passwort eingetragen werden.

#### Google OAuth 2.0-Konfigurationsdatei
Die mit dem Argument *--google* referenzierte Konfigurationsdatei für die OAuth 2.0-API von Google muss eine JSON-Datei mit den folgenden Eigenschaften sein:

	{
		"clientID": "<YOUR_GOOGLE_CLIENT_ID>",
		"clientSecret": "<YOUR_GOOGLE_CLIENT_SECRET>",
		"callbackURL": "https://<YOUR-GLENCOE-HOST>/account/google/callback"
	}

Die Werte der Eigenschaften müssen an die eigenen Google OAuth 2.0 API-Anmeldedaten angepasst werden. Achten Sie darauf, nur die Platzhalter (inklusive der spitzen Klammern) zu ersetzen.

Um neue Anmeldedaten für die Google OAuth 2.0 API zu erstellen, benötigt man zunächst ein [Google-Konto](accounts.google.com/signup/v2/webcreateaccount). Nach Anmeldung in der [Google Developers Console](https://console.developers.google.com) muss dort zunächst ein [neues Projekt](https://console.developers.google.com/projectcreate) angelegt werden. Nach Auswahl des erstellen Projekts können die Anmeldedaten für eine [neue Google OAuth 2.0-Client-ID](https://console.developers.google.com/apis/credentials) erstellt werden:

![Google OAuth 2.0 API-Anmeldedaten](./assets/google-oauth2-ids.png)
![Neue Google OAuth 2.0-Client-ID anlegen](./assets/google-oauth2-create.png)

Die Werte der Felder *clientID* (```<YOUR_GOOGLE_CLIENT_ID>```) und *clientSecret* (```<YOUR_GOOGLE_CLIENT_SECRET>```) in der o.g. Konfigurationsdatei werden zu Beginn des Erstell-Dialogs angezeigt (*Client-ID*, *Clientschlüssel*). Der Name der Client-ID (im Bild: *Release*) kann frei gewählt werden.

Der Host, auf dem Glencoe betrieben werden soll, muss in diesem Dialog zweimal eingetragen werden - einmal als *Autorisierte JavaScript-Quelle* nach dem Schema ```https://<YOUR_GLENCOE_HOST>``` und zudem als *Autorisierte Weiterleitungs-URI* nach dem Schema ```https://<YOUR_GLENCOE_HOST>/account/google/callback```.

Diese Weiterleitungs-URI muss zudem als Wert des Feldes *callbackURL* in die o.g. Konfigurationsdatei eingetragen werden.

## Ausführung mit Prozesskontrollsystem
Wurde die Installation wie oben beschrieben durchgeführt, kann Glencoe auch mithilfe des Prozesskontrolsystems gestartet werden:

	sudo supervisorctl reread
	sudo supervisorctl start glencoe-server

Wurde die Anwendung in ein von der Empfehlung abweichendes Verzeichnis installiert oder eine der Konfigurations- oder Zertifikatsdateien in einem abweichenden Verzeichnis abgelegt bzw. umbenannt, müssen diese Dateipfade in der Supervisor-Konfigurationsdatei */etc/supervisor/conf.d/glencoe-server.conf* zuvor angepasst werden.

Soll Glencoe ohne Datenbankanbindung gestartet werden, müssen die Argumente *--couch* und *--google* (inklusive der jeweils folgenden Dateipfade) in der Zeile beginnend mit *command* in der Supervisor-Konfigurationsdatei entfernt werden.

## Update
Vor einem Versionsupdate müssen ggf. laufende Glencoe-Prozesse zunächst beendet werden. Anschließend kann die ausführbare Anwendung ausgetauscht und neu gestartet werden (hier mithilfe des Prozesskontrollsystem):

	sudo supervisorctl stop glencoe-server

	sudo cp glencoe-server /opt/glencoe

	sudo supervisorctl start glencoe-server

## Test
Um sicherzustellen, dass die Installation erfolgreich war, kann Glencoe nun im Web-Browser aufgerufen werden:

```https://<YOUR_GLENCOE_HOST>/webapp```
