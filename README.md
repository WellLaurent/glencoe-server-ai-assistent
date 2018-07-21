# Glencoe - Specification, Visualization and Formal Analysis of Product Lines

Die vorliegende Beschreibung und der Build-Prozess gehen von einer unixoiden Shell aus. Unter Microsoft Windows kann hierzu z.B. [Cygwin](https://www.cygwin.com/), [Git BASH](https://gitforwindows.org/) oder [Windows Subsystem for Linux](https://docs.microsoft.com/en-us/windows/wsl/install-win10) eingesetzt werden.

## Repositories
Um die Git-Repositories klonen zu können, muss zunächst ein SSH-Schlüsselpaar erzeugt werden. Eine Anleitung findet sich hier:

[GitLab Documentation: SSH](https://docs.gitlab.com/ce/ssh/README.html)

Der öffentliche SSH-Schlüssel muss dann im eigenen GitLab-Profil hinterlegt werden:

[GitLab: SSH Keys](https://fbicode.hochschule-trier.de/profile/keys)

Die drei Git-Repositories *glencoe-lib*, *glencoe-webapp* und *glencoe-server* müssen nun jeweils in einen gleichlautenden Ordner geklont werden. Diese drei Ordner müssen in einem beliebigen Verzeichnis zusammengefasst werden:

```
mkdir ~/glencoe
cd ~/glencoe
git clone git@fbicode.hochschule-trier.de:glencoe/glencoe-lib.git
git clone git@fbicode.hochschule-trier.de:glencoe/glencoe-webapp.git
git clone git@fbicode.hochschule-trier.de:glencoe/glencoe-server.git
```

## Voraussetzungen
Die folgende Software muss zunächst manuell installiert werden:

* [Node.js 8.x inkl. npm 5.x (oder neuer)](https://nodejs.org/)

Auf einem Produktiv-Server wird zudem das npm-Modul [forever](https://www.npmjs.com/package/forever) eingesetzt, um sicher zu stellen, dass Glencoe im Falle einer Beendigung aufgrund eines Fehlers automatisch neu gestartet wird. Dies muss global installiert werden:

```
sudo npm install -g forever
```

Weitere obligatorische Entwicklungs- und Laufzeitabhängigkeiten werden automatisch durch den Build-Prozess installiert.

### Datenbank
Glencoe kann mit oder ohne Datenbankanbindung (zur Verwaltung von Nutzern und deren Feature-Modellen) gestartet werden. Soll die Datenbankanbindung eingesetzt werden, muss zudem [CouchDB 2.x](http://couchdb.apache.org/) installiert werden.

Anschließend muss ein Server-Administrator angelegt werden, z.B. über die Web-Oberfläche Fauxton. Eine Anleitung findet sich hier:

[Using Fauxton: Login/User Management](http://couchdb.apache.org/fauxton-visual-guide/#login)

Der Benutzername (z.B. *glencoe-server*) und das Passwort werden später benötigt und sollten daher gespeichert werden.

### Solver
Die Installation von einem oder mehrerer der folgenden Solver ist nur dann erforderlich, wenn die serverseitigen Analysemöglichkeiten zur Verfügung stehen sollen. Die Tools stehen teilweise nur für unixoide Betriebsyssteme zur Verfügung:

* [PicoSAT](http://fmv.jku.at/picosat/)
* [MiniSat](http://minisat.se/)
* [MapleCOMSPS](https://sites.google.com/a/gsd.uwaterloo.ca/maplesat/)
* [CryptoMiniSat](https://github.com/msoos/cryptominisat/)
* [Glucose](http://www.labri.fr/perso/lsimon/glucose/)
* [fmSAT](https://fbicode.hochschule-trier.de/glencoe/FM-SAT)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [clasp](https://potassco.org/clasp/)
* [Z3](https://github.com/Z3Prover/z3)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)

## Build-Prozess
Die zentralen Build-Skripte sind in der Datei *glencoe-server/package.json* enthalten. Um diese ausführen zu können, zunächst in dieses Verzeichnis wechseln:

```
cd glencoe-server
```

### Bereinigung der Projektordner
```
npm run clean
```

### Erstellung eines ESLint-Reports
```
npm run lint
```

### Ausführung der Unit-Tests
```
npm run test
```

### Aktualisierung aller Entwicklungs- und Laufzeitabhängigkeiten
```
npm run update
```

### Erstellung eines Debug-Builds
* JavaScript- und CSS-Dateien werden nicht minifiziert
* ESLint-Report
* Keine Unit-Tests

```
npm run debug
```

### Erstellung eines Release-Builds
* Minifizierte JavaScript- und CSS-Dateien
* ESLint-Report
* Unit-Tests

```
npm run build
```

Der so erzeugte Debug- bzw. Release-Build liegt anschließend im Unterordner *glencoe-server/dist*.

## Ausführung
Durch Angabe des Kommandozeilenarguments *--help* kann eine vollständige Liste der Kommandozeilenargumente angezeigt werden:

```
node dist/Glencoe.js --help
```

### HTTP
Falls zu Debug-Zwecken die Kommunikation zwischen der Web-Anwendung und dem Server nicht verschlüsselt werden soll oder kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden. In diesem Modus wird außerdem nur ein Prozess gestartet:

```
node dist/Glencoe.js --http
```

Optional kann eine abweichende Portnummer angegeben werden:

```
node dist/Glencoe.js --http 8080
```

Um die Ausführung im HTTP-Modus zu vereinfachen kann auch das Build-Skript *start* verwendet werden. Es startet Glencoe im HTTP-Modus an Port 8080:

```
npm start
```

### HTTPS
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server stark empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Der HTTP-Server dient lediglich dazu, eine explizite Anfrage an Port 80 mithilfe des HTTP-Statuscodes 301 an den HTTPS-Server umzuleiten.

In diesem Modus können die Ports nicht gewählt werden und es werden so viele Prozesse gestartet, wie CPU-Kerne vorhanden sind.

Ein SSL-Schlüsselpaar im PEM-Format wird vorausgesetzt. Testweise kann Glencoe wie folgt gestartet werden:

```
node dist/Glencoe.js
   --public /etc/cacert/glencoe/bundle.pem
   --private /etc/cacert/glencoe/privkey.pem
```

### Datenbankanbindung
Soll Glencoe mit Datenbankanbindung gestartet werden, müssen die Kommandozeilenargumente *--couch* und *--google* gesetzt werden werden. Nach diesen muss jeweils der Pfad zu einer Konfigurationsdatei angegeben werden:

```
node dist/Glencoe.js [...]
   --couch config/couchdb.debug.json
   --google config/google-oauth2.debug.json
```

Die mit dem Argument *--couch* referenzierte Datei muss eine JSON-Datei mit den folgenden Datenbankverbindungseigenschaften sein. Eine Beispieldatei findet sich unter *glencoe-server/config/couchdb.debug.json*. Die Werte der Eigenschaften können an die eigene CouchDB-Installation angepasst werden. Insbesondere muss hier der zu Beginn gewählte Benutzername für den Server-Administrator und das dazugehörige Passwort angegeben werden.

```
{
	"protocol": "http",
	"host": "localhost",
	"port": 5984,
	"username": "glencoe-server",
	"password": "g4NuVX02eJRO37xI"
}
```

Die mit dem Argument *--google* referenzierte Konfigurationsdatei für die OAuth-Schnittstelle von Google liegt im Ordner *glencoe-server/config/google-oauth2.debug.json*. Eine Anpassung ist nicht nötig.

Alternativ kann auch das Build-Skript *start:db* verwendet werden. Es startet Glencoe mit Datenbankanbindung im HTTP-Modus an Port 8080:

```
npm run start:db
```

Auf dem Produktiv-Server *glencoe.hochschule-trier.de* liegen zwei entsprechende Konfigurationsdateien im Ordner */etc/glencoe* bereit.

## Deployment
Als Installationsordner auf einem Produktiv-Server wird */opt/glencoe* empfohlen.

Vor einem Versionsupdate sollten ggf. laufende Glencoe-Prozesse zunächst beendet werden:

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
sudo forever start -a -l /var/log/glencoe.log /opt/glencoe/Glencoe.js
   --public /etc/cacert/glencoe/bundle.pem
   --private /etc/cacert/glencoe/privkey.pem
   --couch /etc/glencoe/couchdb.release.json
   --google /etc/glencoe/google-oauth2.release.json
```

Alternativ kann auch das Build-Skript *upgrade* verwendet werden. Dieses aktualisiert die Quell-Dateien aus den Git-Respositories, erstellt einen Release-Build, kopiert diesen nach */opt/glencoe* und führt ihn aus:

```
sudo npm run upgrade
```

### Autostart
Um Glencoe bei jedem Neustart des Servers automatisch zu starten, muss der obige Aufruf in die Datei */etc/rc.local* aufgenommen werden:

```
#!/bin/sh -e

forever start -a -l /var/log/glencoe.log /opt/glencoe/Glencoe.js --public /etc/cacert/glencoe/bundle.pem --private /etc/cacert/glencoe/privkey.pem --couch /etc/glencoe/couchdb.release.json --google /etc/glencoe/google-oauth2.release.json

exit 0
```
