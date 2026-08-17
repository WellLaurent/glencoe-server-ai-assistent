# Modellinformation: DIMACS

###########################
DIMACS:

{DIMACS}

###########################
Erklärung zur DIMACS-Struktur:

Die DIMACS-Struktur beschreibt das Feature-Modell als aussagenlogische Formel in konjunktiver Normalform. Diese Darstellung ist vor allem für SAT-Solver geeignet und weniger für direkte Nutzererklärungen.

Wichtige Bestandteile:

- Zeilen mit „c“ sind Kommentare.
  - Sie ordnen technische Zahlen den sprechenden Feature-Namen zu.
  - Diese Zuordnung darf intern verwendet werden.
  - In Antworten an den Nutzer dürfen nur die Feature-Namen verwendet werden, nicht die Zahlen.
- Die Zeile mit „p cnf“ beschreibt die Größe der Formel.
  - Die erste Zahl gibt die Anzahl der Variablen an.
  - Die zweite Zahl gibt die Anzahl der Klauseln an.
- Jede weitere Zeile beschreibt eine Bedingung des Modells.
- Jede Bedingung endet mit „0“.
- Eine positive Zahl bedeutet: Das zugehörige Feature ist enthalten.
- Eine negative Zahl bedeutet: Das zugehörige Feature ist nicht enthalten.
- Alle Bedingungen zusammen müssen erfüllt sein, damit eine Konfiguration gültig ist.

Hinweise zur Verwendung:

- Nutze DIMACS nur, um technische Fragen zur formalen Darstellung oder Solver-Eingabe zu beantworten.
- Wenn möglich, bevorzuge für fachliche Nutzerfragen eine verständlichere Modellinformation wie GFM.
- Verwende in Antworten keine Zahlen aus der DIMACS-Darstellung.
- Verwende keine logischen Formeln in der Antwort.
- Erkläre Zusammenhänge nur in natürlicher Sprache.
- Wenn aus DIMACS allein nicht klar hervorgeht, welche fachliche Modellierungsentscheidung hinter einer Bedingung steht, sage das kurz und verständlich.