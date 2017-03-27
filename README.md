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
* [Node.js v7.x (inkl. npm)](https://nodejs.org/)
* [PicoSAT](http://fmv.jku.at/picosat/)
* [MiniSat](http://minisat.se/)
* [clasp](https://potassco.org/clasp/)
* [SPASS](http://www.mpi-inf.mpg.de/departments/automation-of-logic/software/spass-workbench/classic-spass-theorem-prover/)

Weitere Entwicklungs- und Laufzeitabhängigkeiten werden automatisch durch den Build-Prozess installiert.

## Build-Prozess

### Vorbereitungen
Auf unixoiden Entwicklungsmaschinen ist es ratsam, globale npm-Pakete in ein nutzerspezifisches Verzeichnis zu installieren. Dies ermöglicht die Ausführung des Build-Prozesses ohne root-Rechte. Dazu muss das Standard-Installationsverzeichnis von npm wie folgt geändert werden:

[npm: fixing npm permissions](https://docs.npmjs.com/getting-started/fixing-npm-permissions)

Achtung: Unbedingt die Warnung bei *Option 1* beachten!

### Build-Skripte
Die zentralen Build-Skripte sind in der Datei *glencoe-server/package.json* enthalten. Um diese ausführen zu können, zunächst in dieses Verzeichnis wechseln:

```
cd glencoe-server
```

Erstmalige Installation aller Abhängigkeiten:

```
npm run setup
```

Erstellen eines Debug-Builds (Laufzeitabhängigkeiten werden nicht neu installiert, JavaScript- und CSS-Dateien werden nicht minifiziert, kein ESLint-Report, keine Unit-Tests):

```
npm run debug
```

Erstellen eines Release-Builds (alle Laufzeitabhängigkeiten werden neu installiert, minifizierte JavaScript- und CSS-Dateien, ESLint-Report, Unit-Tests):

```
npm run build
```

Der so erzeugte Debug- bzw. Release-Build liegt anschließend im Unterordner *glencoe-server/dist*.

## Ausführung

### HTTP
Falls zu Debug-Zwecken die Kommunikation zwischen der Web-Anwendung und dem Server nicht verschlüsselt werden soll oder kein HTTPS-Server zur Verfügung steht, kann Glencoe über einen reinen HTTP-Server an Port 80 ausgeliefert werden:

```
node dist/Glencoe.js --debug

Glencoe HTTP server listens on port 80.
```

Optional kann eine abweichende Portnummer angegeben werden:

```
node dist/Glencoe.js --debug 8080

Glencoe HTTP server listens on port 8080.
```

Alternativ startet auch das Build-Skript *start* Glencoe im HTTP-Modus an Port 8080:

```
npm start

Glencoe HTTP server listens on port 8080.
```

### HTTPS + HTTP
Für den produktiven Einsatz wird aus Gründen des Datenschutzes eine verschlüsselte Übertragung zwischen der Web-Anwendung und dem Server stark empfohlen. Dazu verfügt Glencoe über einen Modus, in dem sowohl ein HTTPS-Server am Port 443 als auch ein HTTP-Server am Port 80 gestartet wird. Die gesamte Kommunikation findet verschlüsselt über den HTTPS-Server statt, der HTTP-Server leitet lediglich alle Anfragen an den HTTPS-Server weiter.

Für diesen Modus wird ein Server-System mit einem SSL-Schlüsselpaar im PEM-Format vorausgesetzt. Die Ports können nicht gewählt werden.

Testweise kann Glencoe wie folgt in diesem Modus gestartet werden.

```
node dist/Glencoe.js --cert "~/.ssh/public.pem" --key "~/.ssh/private.pem"

Glencoe HTTP server listens on port 80.
Glencoe HTTPS server listens on port 443.
```

## Deployment
Der Release-Build kann auf dem Produktiv-Server nun in ein geeignetes Verzeichnis kopiert werden:

```
sudo mkdir /opt/glencoe
sudo cp -r -a --no-preserve=owner ~/glencoe/glencoe-server/dist/. /opt/glencoe
````

Um Glencoe bei jedem Neustart des Servers automatisch zu starten, muss der folgende Aufruf in die Datei */etc/rc.local* aufgenommen werden:

```
#!/bin/sh -e

node dist/Glencoe.js
     --cert "/etc/cacert/glencoe/glencoe.hochschule-trier.de.cert.pem"
     --key  "/etc/cacert/glencoe/privkey.pem"

exit 0
```

Neustart des Servers:

```
sudo shutdown -r now
```