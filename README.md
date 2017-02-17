# Glencoe - Feature Model Visualization and Analysis

## Voraussetzungen
* node
* npm
* picosat
* minisat
* clasp
* spass

## Entwicklung
Die drei Projekte *glencoe-lib*, *glencoe-webapp* und *glencoe-server* müssen jeweils in einen gleichlautenden Ordner ausgecheckt werden. Diese drei Ordner müssen in einem Order mit beliebigem Namen zusammengefasst werden, z.B.

<pre>
/home/username
    /Glencoe
        /glencoe-lib
        /glencoe-webapp
        /glencoe-server
</pre>

Um die nötigen node-Module erstmalig zu installieren oder um ein Release-Build zu erstellen:

```
cd glencoe-server

npm run build
```

Sollen die node-Module nicht erneut aufgelöst und die JavaScript- sowie CSS-Dateien nicht minifiziert werden:

```
npm run debug
```

Der so erzeugte Build liegt im Unterordner *glencoe-server/dist* und kann wie folgt ausgeführt werden:

```
node dist/Glencoe.js
```
