# Modellinformation: GFM

###########################
GFM:

{GFM}

###########################
Erklärung zur GFM-Struktur:

Die GFM-Struktur beschreibt das Feature-Modell in einer JSON-basierten Darstellung. Sie enthält die fachliche Struktur des Modells und ist besonders hilfreich, um Fragen zur Modellstruktur, zu Features, Parent-Child-Beziehungen und Constraints zu beantworten.

Wichtige Bestandteile:

- „name“ ist der Name des Feature-Modells.
- „features“ enthält alle Features des Modells.
  - Die Schlüssel in „features“ sind interne technische IDs.
  - Für Antworten an den Nutzer soll ausschließlich der Wert „name“ verwendet werden.
  - „optional“ gibt an, ob ein Feature optional oder verpflichtend ist.
  - „type“ beschreibt die Art des Features oder der Feature-Gruppe.
- „tree“ beschreibt die Eltern-Kind-Struktur des Feature-Modells.
  - Die Einträge verweisen über technische IDs auf Features aus „features“.
  - Diese IDs nur zur internen Zuordnung verwenden, nicht in der Antwort nennen.
- „constraints“ enthält zusätzliche Einschränkungen zwischen Features.
  - Requirements, Mutual Exclusions und andere logische Beziehungen sind hier abgelegt.
  - Jeder Constraint enthält das Feld „complex“.
  - „complex: false“ bedeutet, dass der Constraint eine einfache Implikation oder Exclusion zwischen zwei Features ist und in der grafischen Darstellung als Beziehung sichtbar sein kann.
  - „complex: true“ bedeutet, dass der Constraint komplexer ist und nicht als einfacher Pfeil bzw. einfache Exclusion in der Grafik dargestellt werden kann.
  - Diese Beziehungen sollen in natürlicher Sprache erklärt werden.

Hinweise zur Verwendung:

- Nutze die GFM-Daten als bevorzugte Quelle für verständliche Antworten zum Modell.
- Verwende in Antworten nur sprechende Feature-Namen.
- Erkläre Beziehungen zwischen Features in einfacher Sprache.
- Wenn du einen Constraint mit „complex: true“ für eine Erklärung verwendest, erwähne kurz, dass es sich um eine komplexe Regel handelt, die nicht als einfache grafische Beziehung sichtbar ist.
- Erwähne keine JSON-Struktur, technischen IDs oder internen Feldnamen gegenüber dem Nutzer.
- Wenn eine Information im GFM-Kontext nicht vorhanden ist, sage kurz, dass sie aus den ausgewählten Modellinformationen nicht sicher hervorgeht.
