# Glencoe - Feature Model Visualization and Analysis

## Repositories klonen
Die drei Git-Repositories *glencoe-lib*, *glencoe-webapp* und *glencoe-server* müssen jeweils in einen gleichlautenden Ordner geklont werden. Diese drei Ordner müssen in einem Ordner mit beliebigem Namen (z.B. *glencoe*) zusammengefasst werden, z.B.:

```
mkdir ~/glencoe
cd ~/glencoe
git clone https://fbicode.hochschule-trier.de/glencoe/glencoe-lib.git
git clone https://fbicode.hochschule-trier.de/glencoe/glencoe-webapp.git
git clone https://fbicode.hochschule-trier.de/glencoe/glencoe-server.git
```

## Voraussetzungen
Die folgende Software muss zunächst manuell installiert werden:
* nodejs v7.x (inkl. npm)
* picosat
* minisat
* clasp
* spass

Weitere Entwicklungs- und Laufzeit-Abhängigkeiten werden automatisch durch den Build-Prozess installiert.

## Build-Prozess
Der Build-Prozess wird nur von unixoiden Betriebssystemen (z.B. Apple macOS, Linux, BSD) vollständig unterstützt. Ein Debug- oder Release-Build kann aber auch auf anderen Betriebsystemen (z.B. Microsoft Windows) ausgeführt werden, insofern die o.g. Voraussetzungen erfüllt sind.

Auf Entwicklungsmaschinen ist es ratsam, globale npm-Pakete in ein nutzerspezifisches Verzeichnis zu installieren. Dazu muss das Standard-Installationsverzeichnis von npm wie folgt geändert werden:

```
sudo chown -R $(whoami) $(npm config get prefix)/{lib/node_modules,bin,share}
```

Die zentralen Build-Skripte sind in der Datei *glencoe-server/package.json* enthalten. Um diese ausführen zu können, zunächst in dieses Verzeichnis wechseln:

```
cd glencoe-server
```

Erstmalige Installation aller Abhängigkeiten:

```
npm run setup
```

Erstellen eines Debug-Builds (Laufzeit-Abhängigkeiten werden nicht neu installiert, JavaScript- und CSS-Dateien werden nicht minifiziert, kein ESLint-Report, HTTP-Server, Host: localhost, Port: 8080):

```
npm run debug
```

Der so erzeugte Debug-Build liegt im Unterordner *glencoe-server/dist* und kann wie folgt ausgeführt werden:

```
npm start
```

Erstellen eines Release-Builds (alle Laufzeit-Abhängigkeiten werden neu installiert, minifizierte JavaScript- und CSS-Dateien, ESLint-Report, HTTPS-Server, Host: glencoe.hochschule-trier.de, Port: 443):

```
npm run build
```

Der so erzeugte Release-Build liegt im Unterordner *glencoe-server/dist*. Er kann nun in ein geeignetes Verzeichnis (z.B. */opt/glencoe*) auf dem Produktiv-Server kopiert und dort wie folgt ausgeführt werden:

```
cd /opt/glencoe

node Glencoe.js
	--host "https://glencoe.hochschule-trier.de"
	--port 443
	--secure
	--cert "/etc/cacert/glencoe/glencoe.hochschule-trier.de.cert.pem"
	--key  "/etc/cacert/glencoe/privkey.pem"
```