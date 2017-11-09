# Glencoe - Feature Model Visualization and Analysis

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
* [Node.js 8.x inkl. npm 5.x](https://nodejs.org/)
* [PicoSAT](http://fmv.jku.at/picosat/)
* [MiniSat](http://minisat.se/)
* [MapleCOMSPS](https://sites.google.com/a/gsd.uwaterloo.ca/maplesat/)
* [CryptoMiniSat](https://github.com/msoos/cryptominisat/)
* [Glucose](http://www.labri.fr/perso/lsimon/glucose/)
* [clasp](https://potassco.org/clasp/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)
* [miniC2D](http://reasoning.cs.ucla.edu/minic2d/)
* [fmSAT](https://fbicode.hochschule-trier.de/glencoe/FM-SAT)

Auf einem Produktiv-Server wird zudem das npm-Modul [forever](https://www.npmjs.com/package/forever) eingesetzt, um sicher zu stellen, dass Glencoe im Falle einer Beendigung aufgrund eines Fehlers automatisch neu gestartet wird. Dies muss global installiert werden:

```
sudo npm install -g forever
```

Weitere Entwicklungs- und Laufzeitabhängigkeiten werden automatisch durch den Build-Prozess installiert.

## Build-Prozess
Die zentralen Build-Skripte sind in der Datei *glencoe-server/package.json* enthalten. Um diese ausführen zu können, zunächst in dieses Verzeichnis wechseln:

```
cd glencoe-server
```

### Bereinigung der Projektordner:
```
npm run clean
```

### Erstellung eines ESLint-Reports:
```
npm run lint
```

### Ausführung der Unit-Tests:
```
npm run test
```

### Erstellung eines Debug-Builds:
* Abhängigkeiten werden nicht neu installiert
* JavaScript- und CSS-Dateien werden nicht minifiziert
* ESLint-Report
* Keine Unit-Tests

```
npm run debug
```

### Erstellung eines Release-Builds:
* Abhängigkeiten werden neu installiert
* Minifizierte JavaScript- und CSS-Dateien
* ESLint-Report
* Unit-Tests

```
npm run build
```

Der so erzeugte Debug- bzw. Release-Build liegt anschließend im Unterordner *glencoe-server/dist*.

## Ausführung

### HTTP
Falls zu Debug-Zwecken die Kommunikation zwischen der Web-Anwendung und dem Server nicht verschlüsselt werden soll oder kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden. In diesem Modus wird nur ein Prozess gestartet:

```
node dist/Glencoe.js --debug
```

Optional kann eine abweichende Portnummer angegeben werden:

```
node dist/Glencoe.js --debug 8080
```

Alternativ startet auch das Build-Skript *start* Glencoe im HTTP-Modus an Port 8080:

```
npm start
```

### HTTPS + HTTP
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server stark empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Die gesamte Kommunikation findet verschlüsselt über den HTTPS-Server statt, der HTTP-Server leitet lediglich alle Anfragen an den HTTPS-Server weiter.

In diesem Modus können die Ports nicht gewählt werden und es werden so viele Prozesse gestartet, wie CPU-Kerne vorhanden sind.

Ein SSL-Schlüsselpaar im PEM-Format wird vorausgesetzt. Testweise kann Glencoe wie folgt gestartet werden:

```
node dist/Glencoe.js --cert "/etc/cacert/glencoe/bundle.pem" --key "/etc/cacert/glencoe/privkey.pem"
```

## Deployment
Der Release-Build kann auf dem Produktiv-Server nun in ein geeignetes Verzeichnis installiert werden:

```
sudo mkdir -p /opt/glencoe
sudo cp -r -a --no-preserve=owner ~/glencoe/glencoe-server/dist/. /opt/glencoe
````

Alternativ kann auch das Build-Skript *update* verwendet werden. Dieses aktualisiert die Quell-Dateien aus den Git-Respositories, erstellt einen Release-Build, beendet ggf. laufende Prozesse (forever und glencoe) und kopiert den Release-Build nach */opt/glencoe*:

```
sudo npm run update
```

### Autostart
Um Glencoe bei jedem Neustart des Servers automatisch zu starten, muss der folgende Aufruf in die Datei */etc/rc.local* aufgenommen werden:

```
forever start -a -l /opt/glencoe/glencoe.log /opt/glencoe/Glencoe.js --cert "/etc/cacert/glencoe/bundle.pem" --key "/etc/cacert/glencoe/privkey.pem"
```

Es wird außerdem empfohlen, die Option *-e* aus der shebang line zu entfernen, um einen ordnungsgemäßen Start des Produktiv-Servers auch dann zu gewährleisten, falls Glencoe nicht gestartet werden konnte (siehe [rc.local](https://wiki.ubuntuusers.de/rc.local/)).

Die Datei */etc/rc.local* sollte also folgenden Inhalt haben:

```
#!/bin/sh

forever start -a -l /opt/glencoe/glencoe.log /opt/glencoe/Glencoe.js --cert "/etc/cacert/glencoe/bundle.pem" --key "/etc/cacert/glencoe/privkey.pem"

exit 0
```


Abschließender Neustart des Servers:

```
sudo shutdown -r now
```
