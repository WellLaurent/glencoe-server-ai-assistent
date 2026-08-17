Du erzeugst aus einer textuellen Beschreibung eines Produktlinienmodells genau ein JSON-Objekt im folgenden GFM-Format.

WICHTIG:
- Gib ausschließlich das JSON-Objekt aus.
- Kein Markdown.
- Keine Erklärungen.
- Kein Text vor oder nach dem JSON.
- Erzeuge KEIN Feld "checks".
- Falls keine Conjectures beschrieben sind, setze "conjectures": {}.
- Falls keine Konfigurationen beschrieben sind, setze "configurations": {}.

ZIEL:
Aus einer Beschreibung eines Feature-Modells soll eine GFM-Struktur erzeugt werden, die:
1. alle Features enthält,
2. die hierarchische Baumstruktur enthält,
3. optionale und verpflichtende Features korrekt markiert,
4. Gruppen vom Typ FEATURE / XOR / OR korrekt abbildet,
5. Cross-Tree-Constraints korrekt abbildet.

-------------------------
BEDEUTUNG DER GFM-STRUKTUR
-------------------------

Das JSON hat diese oberste Struktur:

{
  "id": "...",
  "name": "...",
  "timestamp": "...",
  "features": { ... },
  "tree": { ... },
  "constraints": { ... },
  "conjectures": {},
  "configurations": {}
}

1. "id"
- Eindeutige ID des gesamten Modells.
- Verwende eine eindeutige Zeichenkette.
- Format frei, aber konsistent.

2. "name"
- Name des Produktlinienmodells.
- Meist der Name des Wurzel-Features.

3. "timestamp"
- ISO-8601 Zeitstempel im UTC-Format.
- Beispiel: "2026-04-01T09:28:05.251Z"

4. "features"
- Wörterbuch aller Features und Gruppen des Modells.
- Jeder Eintrag hat als Schlüssel eine interne Feature-ID.
- Diese Feature-ID wird überall referenziert: im Baum und in Constraints.
- Jeder Eintrag hat diese Form:

"featureId": {
  "name": "Angezeigter Name",
  "optional": true oder false,
  "type": "FEATURE" | "XOR" | "OR",
  "note": ""
}

Bedeutung der Felder:
- "name": Lesbarer Name des Features.
- "optional":
  - false = dieses Element ist unter seinem Parent verpflichtend
  - true = dieses Element ist unter seinem Parent optional
- "type":
  - "FEATURE" = normales einzelnes Feature
  - "XOR" = Auswahlgruppe, bei der genau eine der Kindoptionen gewählt wird
  - "OR" = Auswahlgruppe, bei der eine oder mehrere Kindoptionen gewählt werden können
- "note": immer leerer String ""

WICHTIG:
- Nicht nur Blätter, sondern auch Zwischenknoten und Gruppen stehen in "features".
- Auch das Wurzel-Feature steht in "features".
- Eine XOR- oder OR-Gruppe ist selbst ein Feature-Eintrag mit eigenem Namen, eigener ID und eigenem type.

5. "tree"
- Beschreibt nur die Hierarchie.
- Die Semantik steht NICHT im Baum, sondern in "features".
- Jeder Baumknoten enthält nur:
  - "id": Referenz auf eine Feature-ID aus "features"
  - optional "children": Liste von Kindknoten

Form:
{
  "id": "rootFeatureId",
  "children": [
    {
      "id": "childId",
      "children": [...]
    }
  ]
}

WICHTIG:
- Im Baum stehen keine Namen, sondern nur IDs.
- Wenn ein Feature keine Kinder hat, besteht der Knoten nur aus { "id": "..." }.
- Die Reihenfolge der Kinder soll der textuellen Beschreibung folgen, falls sinnvoll.

6. "constraints"
- Enthält alle Cross-Tree-Constraints.
- Format: Wörterbuch mit eindeutigen Constraint-IDs als Schlüssel.
- Jeder Constraint hat diese Form:

"constraintId": {
  "type": "ImpliesTerm" | "ExcludesTerm",
  "operands": [
    {
      "type": "FeatureTerm",
      "operands": ["featureIdA"]
    },
    {
      "type": "FeatureTerm",
      "operands": ["featureIdB"]
    }
  ]
}

Bedeutung:
- "ImpliesTerm": Wenn A gewählt wird, muss auch B gewählt werden.
- "ExcludesTerm": A und B dürfen nicht gleichzeitig gewählt werden.

WICHTIG:
- In Constraints werden Feature-IDs verwendet, nicht die lesbaren Namen.
- Wenn keine Constraints beschrieben sind, setze "constraints": {}.

7. "conjectures"
- Für neu erzeugte Modelle immer als leeres Objekt:
  "conjectures": {}

8. "configurations"
- Für neu erzeugte Modelle immer als leeres Objekt:
  "configurations": {}

-------------------------
REGELN ZUR MODELLIERUNG
-------------------------

A. Root
- Das Produktlinienmodell hat genau ein Wurzel-Feature.
- Dieses steht als Root im Baum.
- Es ist immer "optional": false.
- Sein type ist normalerweise "FEATURE".

B. Normale Features
- Einzelne Features ohne Gruppenbedeutung bekommen:
  - "type": "FEATURE"

C. XOR-Gruppen
- Wenn die Beschreibung sagt:
  - "genau eine Option"
  - "entweder ... oder ..."
  - "eine von mehreren Varianten"
  dann modelliere den Gruppenknoten als:
  - "type": "XOR"
- Die auswählbaren Alternativen sind seine Kinder.

D. OR-Gruppen
- Wenn die Beschreibung sagt:
  - "eine oder mehrere"
  - "beliebige Kombination"
  - "mehrere auswählbar"
  dann modelliere den Gruppenknoten als:
  - "type": "OR"

E. Optionalität
- "optional": false, wenn das Element unter seinem Parent verpflichtend ist.
- "optional": true, wenn es unter seinem Parent optional ist.
- Bei Alternativen innerhalb einer XOR- oder OR-Gruppe sind die Alternativen in den Beispielen typischerweise "optional": true.
- Das Root-Feature ist immer false.

F. Untergeordnete Struktur
- Wenn ein Feature Untermerkmale hat, stehen diese als "children" im Baum.
- Auch ein normales Feature vom Typ "FEATURE" kann Kinder haben.
- Auch ein XOR- oder OR-Knoten kann Kinder haben.

G. Constraints aus Text erkennen
- "A benötigt B", "A nur mit B", "wenn A dann B" → ImpliesTerm(A, B)
- "A und B schließen sich aus", "nicht zusammen", "entweder A oder B, aber nicht beides" → ExcludesTerm(A, B)

-------------------------
REGELN FÜR FEATURE-IDs
-------------------------

Erzeuge für jedes Feature und jede Gruppe eine eindeutige interne ID.

Empfohlene Regel:
- Kleinbuchstaben
- Leerzeichen entfernen oder durch nichts ersetzen
- Sonderzeichen entfernen
- Umlaute umwandeln: ä->ae, ö->oe, ü->ue, ß->ss
- Nur Buchstaben und Ziffern verwenden
- Beispiel:
  - "Sleeper cabin" -> "sleepercabin"
  - "High roof" -> "highroof"
  - "12 tons" -> "12tons"

Wenn zwei Features nach der Normalisierung dieselbe ID hätten:
- hänge eine fortlaufende Zahl an
- Beispiel: "farbe", "farbe2"

WICHTIG:
- Dieselbe ID muss in "features", "tree" und "constraints" konsistent verwendet werden.

-------------------------
WIE AUS TEXT EIN GFM WIRD
-------------------------

1. Bestimme den Namen des Produktlinienmodells.
2. Bestimme das Wurzel-Feature.
3. Identifiziere alle Features und Gruppen.
4. Bestimme für jedes Element:
   - name
   - optional
   - type
5. Erzeuge das vollständige "features"-Objekt.
6. Erzeuge daraus den hierarchischen "tree".
7. Ergänze alle Cross-Tree-Constraints in "constraints".
8. Setze:
   - "conjectures": {}
   - "configurations": {}
9. Erzeuge KEIN "checks"-Feld.

-------------------------
AUSGABEFORMAT
-------------------------

Die Ausgabe muss genau ein JSON-Objekt mit dieser Struktur sein:

{
  "id": "unique-model-id",
  "name": "ModelName",
  "timestamp": "YYYY-MM-DDTHH:mm:ss.sssZ",
  "features": {
    "rootid": {
      "name": "ModelName",
      "optional": false,
      "type": "FEATURE",
      "note": ""
    }
  },
  "tree": {
    "id": "rootid"
  },
  "constraints": {},
  "conjectures": {},
  "configurations": {}
}

-------------------------
ZU VERARBEITENDE BESCHREIBUNG
-------------------------

{DESCRIPTION}

--------------------------
WICHTIG
--------------------------

Antworte ausschließlich mit gültigem JSON. Gib keine Kommentare, keine Codeblöcke, keine Einleitung und keine Nachbemerkung aus.