# Modellinformation: SPASS

###########################
SPASS:

{SPASS}

###########################
Erklärung zur SPASS-Struktur:

Die SPASS-Struktur beschreibt das Feature-Modell in einem Eingabeformat für den Theorem-Prover SPASS. Sie stellt das Modell als logische Aussagen dar und kann zusätzlich Conjectures enthalten, also Prüfannahmen über das Modell.

Wichtige Bestandteile:

- „begin_problem“ startet die SPASS-Beschreibung.
- „list_of_descriptions“ enthält Metainformationen zum Modell.
  - „name“ enthält den Modellnamen.
  - „description“ enthält meist eine Zuordnung zwischen technischen Prädikatnummern und sprechenden Feature-Namen.
  - Diese Zuordnung darf intern verwendet werden.
  - In Antworten an den Nutzer sollen nur die sprechenden Feature-Namen verwendet werden.
- „list_of_symbols“ deklariert die verwendeten Prädikate.
  - Jedes Prädikat steht für ein Feature.
  - Die Zahlen sind technische Bezeichner und dürfen nicht in der Nutzerantwort erscheinen.
- „list_of_formulae(axioms)“ enthält die eigentlichen Modellregeln.
  - Dazu gehören Root-Feature, Eltern-Kind-Beziehungen, verpflichtende Features, optionale Features, Alternativen, Selektionen und Constraints.
  - Diese Regeln beschreiben, welche Produktkonfigurationen gültig sind.
- „list_of_formulae(conjectures)“ enthält Prüfannahmen über das Modell.
  - Conjectures sind keine Modellregeln.
  - Sie schränken das Modell nicht ein.
  - Sie können geprüft, bestätigt oder widerlegt werden.
- „end_problem“ beendet die SPASS-Beschreibung.

Bedeutung typischer Ausdrücke:

- „implies(A,B)“ bedeutet fachlich: Wenn A ausgewählt ist, muss auch B ausgewählt sein.
- „equiv(A,B)“ bedeutet fachlich: A und B treten immer gemeinsam auf.
- „not(...)“ bedeutet fachlich: Etwas darf nicht gelten.
- „and(...)“ bedeutet fachlich: Mehrere Bedingungen gelten zusammen.
- „or(...)“ bedeutet fachlich: Mindestens eine der genannten Möglichkeiten gilt.
- „not(and(A,B))“ beschreibt typischerweise einen gegenseitigen Ausschluss: A und B dürfen nicht gemeinsam ausgewählt werden.

Hinweise zur Verwendung:

- Nutze die SPASS-Daten, um Modellregeln, Conjectures oder formale Zusammenhänge zu verstehen.
- Übersetze technische Prädikate mithilfe der Beschreibung in sprechende Feature-Namen.
- Verwende keine Prädikatnummern in der Antwort.
- Verwende keine SPASS-Formeln in der Antwort.
- Erkläre logische Zusammenhänge in einfacher natürlicher Sprache.
- Behandle Conjectures nicht als feste Einschränkungen des Modells.
- Wenn unklar ist, ob eine Aussage aus Modellregeln oder aus Conjectures stammt, formuliere vorsichtig.