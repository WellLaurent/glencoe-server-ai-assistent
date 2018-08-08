# Glencoe - Specification, Visualization and Formal Analysis of Product Lines

![Glencoe](./assets/banner.png)

In den folgenden Abschnitten wird die Installation und Konfiguration von Glencoe für den On-premise-Betrieb erläutert.

Der On-premise-Betrieb und die Nutzung unterliegen individuellen Lizenzvereinbarungen.

## Voraussetzungen
### Betriebssystem
Glencoe setzt eine Linux-Distribution für die x64-Architektur voraus. Die Einrichtung und der Betrieb unter Ubuntu 16.04 LTS (*Xenial Xerus*) sowie unter Ubuntu 18.04 LTS (*Bionic Beaver*) wurde erfolgreich getestet.

Im Folgenden wird die Installation und Konfiguration unter den genannten Ubuntu-Versionen beschrieben. Auf anderen kompatiblen Betriebsystemen kann die Einrichtung abweichen.

### Datenbank
Glencoe kann mit oder ohne Datenbankanbindung (zur Verwaltung von Nutzern und deren Feature-Modellen) gestartet werden. Soll die Datenbankanbindung eingesetzt werden, muss die Datenbank zunächst installiert werden:

[CouchDB 2.x](http://couchdb.apache.org/)

Anschließend muss ein Server-Administrator angelegt werden, z.B. über die Web-Oberfläche Fauxton. Eine Anleitung findet sich hier:

[Using Fauxton: Login/User Management](http://couchdb.apache.org/fauxton-visual-guide/#login)

Der Benutzername (z.B. *glencoe-server*) und das Passwort werden später benötigt und sollten daher notiert werden.

### Solver
Die folgenden Kommandozeilenwerkzeuge werden für die Analyse von Feature-Modellen benötigt und werden mitausgeliefert:

* [PicoSAT](http://fmv.jku.at/picosat/)
* [MiniSat](http://minisat.se/)
* [MapleCOMSPS](https://sites.google.com/a/gsd.uwaterloo.ca/maplesat/)
* [Glucose](http://www.labri.fr/perso/lsimon/glucose/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [clasp](https://potassco.org/clasp/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)

Um die Werkzeuge in das Verzeichnis */usr/local/bin* zu kopieren und weitere Abhängigkeiten der Werkzeuge zu installieren, steht ein einfaches Shell-Skript zur Verfügung:

```
cd solvers
sudo sh install.sh
cd ..
```

### Prozesskontrollsystem
Auf einem Produktiv-Server kann das Prozesskontrollsystem [supervisor](http://supervisord.org) eingesetzt, um sicher zu stellen, dass Glencoe automatisch mit dem Betriebsysstem gestartet wird und im Falle einer Beendigung aufgrund eines Fehlers automatisch neu gestartet wird. Dieser Dienst muss zunächst installiert werden:

```
sudo apt install supervisor
```

Um sicherzustellen, dass der Dienst aktiv ist, kann dieser manuell (neu-)gestartet werden:

```
sudo service supervisor restart
```

## Installation
Als Installationsordner wird */opt/glencoe* empfohlen.

**TODO** Vor einem Versionsupdate sollten ggf. laufende Glencoe-Prozesse zunächst beendet werden:

```
sudo pkill -f /opt/glencoe/Glencoe.js
```

Der Release-Build kann anschließend in das Installationsverzeichnis kopiert werden:

```
sudo mkdir -p /opt/glencoe
sudo cp -r -a --no-preserve=owner ~/glencoe/glencoe-server/dist/. /opt/glencoe
````

Glencoe kann anschließend wie folgt gestartet werden:

```
sudo forever start -a -l /var/log/glencoe.log /opt/glencoe/Glencoe.js --cert /etc/cacert/glencoe/bundle.pem --key /etc/cacert/glencoe/privkey.pem --couch /opt/couchdb.release.json --google /opt/google-oauth2.release.json
```


## Ausführung
Durch Angabe des Kommandozeilenarguments *--help* kann eine vollständige Liste der Kommandozeilenargumente angezeigt werden:

```
./glencoe-server --help
```

### HTTP
Falls die Kommunikation zwischen der Web-Anwendung und dem Server nicht verschlüsselt werden soll oder kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden. In diesem Modus wird außerdem nur ein Prozess gestartet:

```
./glencoe-server --http
```

Optional kann eine abweichende Portnummer angegeben werden:

```
./glencoe-server --http 8080
```

### HTTPS
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server stark empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Der HTTP-Server dient lediglich dazu, eine explizite Anfrage an Port 80 mithilfe des HTTP-Statuscodes 301 an den HTTPS-Server umzuleiten.

In diesem Modus können die Ports nicht gewählt werden und es werden so viele Prozesse gestartet, wie CPU-Kerne vorhanden sind.

Ein SSL-Schlüsselpaar im PEM-Format wird vorausgesetzt. Testweise kann Glencoe wie folgt gestartet werden:

```
./glencoe-server
   --cert /etc/glencoe/public.pem
   --key /etc/glencoe/private.pem
```

### Datenbankanbindung
Soll Glencoe mit Datenbankanbindung gestartet werden, müssen die Kommandozeilenargumente *--couch* und *--google* gesetzt werden werden. Nach diesen muss jeweils der Pfad zu einer Konfigurationsdatei angegeben werden:

```
./glencoe-server [...]
   --couch /etc/glencoe/couchdb.json
   --google /etc/glencoe/google-oauth2.json
```

#### CouchDB-Konfigurationsdatei

Die mit dem Argument *--couch* referenzierte Datei muss eine JSON-Datei mit den folgenden Datenbankverbindungseigenschaften sein. Eine Beispieldatei liegt unter *config/couchdb.example.json*:

```
{
	"protocol": "http",
	"host": "localhost",
	"port": 5984,
	"username": "<YOUR_COUCHDB_ADMIN_ACCOUNT_NAME>",
	"password": "<YOUR_COUCHDB_ADMIN_ACCOUNT_PASSWORD>"
}
```

Die Werte der Eigenschaften müssen an die eigene CouchDB-Installation angepasst werden. Insbesondere müssen hier der zu Beginn gewählte Benutzername für den Server-Administrator und das dazugehörige Passwort eingetragen werden.

#### Google OAuth 2.0-Konfigurationsdatei

Die mit dem Argument *--google* referenzierte Konfigurationsdatei für die OAuth 2.0-API von Google muss eine JSON-Datei mit den folgenden Eigenschaften sein. Eine Beispieldatei liegt unter *config/google-oauth2.example.json*:

```
{
	"clientID": "<YOUR_GOOGLE_CLIENT_ID>",
	"clientSecret": "<YOUR_GOOGLE_CLIENT_SECRET>",
	"callbackURL": "https://<YOUR-GLENCOE-HOST>/account/google/callback"
}
```

Die Werte der Eigenschaften müssen an die eigenen Google OAuth 2.0 API-Anmeldedaten (siehe unten) angepasst werden. Achten Sie darauf, nur die Platzhalter (inklusive der spitzen Klammern) zu ersetzen.

#### Google OAuth 2.0 API-Anmeldedaten

Um neue Anmeldedaten für die Google OAuth 2.0 API zu erstellen, benötigt man zunächst ein [Google-Konto](accounts.google.com/signup/v2/webcreateaccount). Nach Anmeldung in der [Google Developers Console](https://console.developers.google.com) muss dort zunächst ein [neues Projekt](https://console.developers.google.com/projectcreate) angelegt werden. Nach Auswahl des erstellen Projekts können die Anmeldedaten für eine [neue Google OAuth 2.0-Client-ID](https://console.developers.google.com/apis/credentials) erstellt werden:

![Google OAuth 2.0 API-Anmeldedaten](./assets/google-oauth2-ids.png)
![Neue Google OAuth 2.0-Client-ID anlegen](./assets/google-oauth2-create.png)

Die Werte der Felder *clientID* (```<YOUR_GOOGLE_CLIENT_ID>```) und *clientSecret* (```<YOUR_GOOGLE_CLIENT_SECRET>```) in der o.g. Konfigurationsdatei werden zu Beginn des Erstell-Dialogs angezeigt (*Client-ID*, *Clientschlüssel*). Der Name der Client-ID (im Bild: *Release*) kann frei gewählt werden.

Der Host, auf dem Glencoe betrieben werden soll, muss in diesem Dialog zwei Mal eingetragen werden - einmal als *Autorisierte JavaScript-Quelle* nach dem Schema ```https://<YOUR_GLENCOE_HOST>``` und zudem als *Autorisierte Weiterleitungs-URI* nach dem Schema ```https://<YOUR_GLENCOE_HOST>/account/google/callback```.

Diese Weiterleitungs-URI muss zudem als Wert des Feldes *callbackURL* in die o.g. Konfigurationsdatei eingetragen werden.

### Autostart
**TODO** Um Glencoe bei jedem Neustart des Servers automatisch zu starten, muss der obige Aufruf in die Datei */etc/rc.local* aufgenommen werden:

```
#!/bin/sh -e

forever start -a -l /var/log/glencoe.log /opt/glencoe/Glencoe.js --cert /etc/cacert/glencoe/bundle.pem --key /etc/cacert/glencoe/privkey.pem --couch /opt/couchdb.release.json --google /opt/google-oauth2.release.json

exit 0
```
