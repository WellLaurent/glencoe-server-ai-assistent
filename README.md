# Glencoe - Feature Model Visualization and Analysis

## Repositories klonen
Der persönliche, öffentliche SSH-Schlüssel muss zunächst im eigenen GitLab-Profil hinterlegt werden. Eine Anleitung zur Erzeugung von SSH-Schlüsselpaaren findet sich hier:

[GitLab Documentation: SSH](https://docs.gitlab.com/ce/ssh/README.html)

Die drei Git-Repositories *glencoe-lib*, *glencoe-webapp* und *glencoe-server* müssen jeweils in einen gleichlautenden Ordner geklont werden. Diese drei Ordner müssen in einem Ordner mit beliebigem Namen (z.B. *glencoe*) zusammengefasst werden:

```
mkdir ~/glencoe
cd ~/glencoe
git clone git@fbicode.hochschule-trier.de:glencoe/glencoe-lib.git
git clone git@fbicode.hochschule-trier.de:glencoe/glencoe-webapp.git
git clone git@fbicode.hochschule-trier.de:glencoe/glencoe-server.git
```

## Voraussetzungen
Die folgende Software muss zunächst manuell installiert werden:
* Node.js v7.x (inkl. npm)
* PicoSAT
* MiniSat
* clasp
* SPASS

Weitere Entwicklungs- und Laufzeitabhängigkeiten werden automatisch durch den Build-Prozess installiert.

## Build-Prozess
Auf unixoiden Entwicklungsmaschinen ist es ratsam, globale npm-Pakete in ein nutzerspezifisches Verzeichnis zu installieren. Dazu muss das Standard-Installationsverzeichnis von npm wie folgt geändert werden:

[npm: fixing npm permissions](https://docs.npmjs.com/getting-started/fixing-npm-permissions)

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

Der so erzeugte Debug-Build liegt im Unterordner *glencoe-server/dist*. Zum Starten eines HTTP-Servers am Port 8080:

```
npm start
```

Erstellen eines Release-Builds (alle Laufzeitabhängigkeiten werden neu installiert, minifizierte JavaScript- und CSS-Dateien, ESLint-Report, Unit-Tests):

```
npm run build
```

Der so erzeugte Release-Build liegt im Unterordner *glencoe-server/dist*.

## Deployment
Der Release-Build kann auf dem Produktiv-Server nun in ein geeignetes Verzeichnis (z.B. */opt/glencoe*) kopiert werden:

```
sudo mkdir /opt/glencoe
sudo cp -r -a --no-preserve=owner dist/. /opt/glencoe
````

Um Glencoe bei jedem Neustart des Servers automatisch zu starten, muss der folgende Aufruf in die Datei */etc/rc.local* aufgenommen werden:

```
#!/bin/sh -e

node /opt/glencoe/Glencoe.js
	--secure
	--cert "/etc/cacert/glencoe/glencoe.hochschule-trier.de.cert.pem"
	--key  "/etc/cacert/glencoe/privkey.pem"

exit 0
```

Neustart des Servers:

```
sudo shutdown -r now
```