# Glencoe - Feature Model Visualization and Analysis

## Voraussetzungen
Die folgende Software muss zunächst manuell installiert werden:
* node
* npm
* picosat
* minisat
* clasp
* spass

Weitere Abhängigkeiten werden automatisch durch den Build-Prozess installiert.

## Checkout
Die drei Projekte *glencoe-lib*, *glencoe-webapp* und *glencoe-server* müssen jeweils in einen gleichlautenden Ordner ausgecheckt werden. Diese drei Ordner müssen in einem Order mit beliebigem Namen zusammengefasst werden, z.B.

<pre>
/home
   /username
      /Glencoe
         /glencoe-lib
         /glencoe-webapp
         /glencoe-server
</pre>

## Build-Prozess

Unter unixoiden Betriebssystemen ist es ratsam, globale npm-Pakete in ein nutzerspezifisches Verzeichnis zu installieren. Dazu muss das Standard-Installationsverzeichnis von npm geändert werden:

```
sudo chown -R $(whoami) $(npm config get prefix)/{lib/node_modules,bin,share}
```

Die zentralen Build-Skripte sind in der Datei *glencoe-server/package.json* enthalten. Um diese ausführen zu können, zunächst in das Verzeichnis wechseln:

```
cd glencoe-server
```

Erstmalige Installation aller Abhängigkeiten:

```
npm run setup
```

Erstellen eines Release-Builds (alle Abhängigkeiten werden neu installiert, minifizierte JavaScript- und CSS-Dateien, ESLint-Report):

```
npm run build
```

Erstellen eines Debug-Builds (Abhängigkeiten werden vorausgesetzt, JavaScript- und CSS-Dateien werden nicht minifiziert, kein ESLint-Report):

```
npm run debug
```

Der so erzeugte Build liegt im Unterordner *glencoe-server/dist* und kann wie folgt ausgeführt werden:

```
npm start
```
