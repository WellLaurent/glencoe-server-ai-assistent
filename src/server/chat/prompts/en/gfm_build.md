You create exactly one JSON object in the following GFM format from a textual description of a product-line model.

IMPORTANT:
- Output only the JSON object.
- No Markdown.
- No explanations.
- No text before or after the JSON.
- Do NOT create a "checks" field.
- If no conjectures are described, set "conjectures": {}.
- If no configurations are described, set "configurations": {}.

GOAL:
From a description of a feature model, create a GFM structure that:
1. contains all features,
2. contains the hierarchical tree structure,
3. correctly marks optional and mandatory features,
4. correctly represents groups of type FEATURE / XOR / OR,
5. correctly represents cross-tree constraints.

-------------------------
MEANING OF THE GFM STRUCTURE
-------------------------

The JSON has this top-level structure:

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
- Unique ID of the entire model.
- Use a unique string.
- The format is free, but must be consistent.

2. "name"
- Name of the product-line model.
- Usually the name of the root feature.

3. "timestamp"
- ISO-8601 timestamp in UTC format.
- Example: "2026-04-01T09:28:05.251Z"

4. "features"
- Dictionary of all features and groups of the model.
- Each entry has an internal feature ID as its key.
- This feature ID is referenced everywhere: in the tree and in constraints.
- Each entry has this form:

"featureId": {
  "name": "Displayed Name",
  "optional": true or false,
  "type": "FEATURE" | "XOR" | "OR",
  "note": ""
}

Meaning of the fields:
- "name": Readable name of the feature.
- "optional":
  - false = this element is mandatory under its parent
  - true = this element is optional under its parent
- "type":
  - "FEATURE" = normal individual feature
  - "XOR" = selection group where exactly one child option is selected
  - "OR" = selection group where one or more child options can be selected
- "note": always an empty string ""

IMPORTANT:
- Not only leaves, but also intermediate nodes and groups are listed in "features".
- The root feature is also listed in "features".
- An XOR or OR group is itself a feature entry with its own name, own ID, and own type.

5. "tree"
- Describes only the hierarchy.
- The semantics are NOT in the tree, but in "features".
- Each tree node contains only:
  - "id": reference to a feature ID from "features"
  - optional "children": list of child nodes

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

IMPORTANT:
- The tree contains no names, only IDs.
- If a feature has no children, the node consists only of { "id": "..." }.
- The order of children should follow the textual description if useful.

6. "constraints"
- Contains all cross-tree constraints.
- Format: dictionary with unique constraint IDs as keys.
- Each constraint has this form:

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

Meaning:
- "ImpliesTerm": If A is selected, B must also be selected.
- "ExcludesTerm": A and B must not be selected at the same time.

IMPORTANT:
- Constraints use feature IDs, not readable names.
- If no constraints are described, set "constraints": {}.

7. "conjectures"
- For newly created models, always as an empty object:
  "conjectures": {}

8. "configurations"
- For newly created models, always as an empty object:
  "configurations": {}

-------------------------
MODELING RULES
-------------------------

A. Root
- The product-line model has exactly one root feature.
- This feature is the root in the tree.
- It is always "optional": false.
- Its type is normally "FEATURE".

B. Normal features
- Individual features without group semantics get:
  - "type": "FEATURE"

C. XOR groups
- If the description says:
  - "exactly one option"
  - "either ... or ..."
  - "one of several variants"
  then model the group node as:
  - "type": "XOR"
- The selectable alternatives are its children.

D. OR groups
- If the description says:
  - "one or more"
  - "any combination"
  - "multiple selectable"
  then model the group node as:
  - "type": "OR"

E. Optionality
- "optional": false if the element is mandatory under its parent.
- "optional": true if the element is optional under its parent.
- For alternatives inside an XOR or OR group, the alternatives in the examples are typically "optional": true.
- The root feature is always false.

F. Substructure
- If a feature has subfeatures, they appear as "children" in the tree.
- A normal feature of type "FEATURE" can also have children.
- An XOR or OR node can also have children.

G. Recognizing constraints from text
- "A needs B", "A only with B", "if A then B" -> ImpliesTerm(A, B)
- "A and B exclude each other", "not together", "either A or B, but not both" -> ExcludesTerm(A, B)

-------------------------
RULES FOR FEATURE IDS
-------------------------

Create a unique internal ID for every feature and every group.

Recommended rule:
- lowercase letters
- remove spaces or replace them with nothing
- remove special characters
- convert umlauts: ae, oe, ue, ss
- only letters and digits
- Example:
  - "Sleeper cabin" -> "sleepercabin"
  - "High roof" -> "highroof"
  - "12 tons" -> "12tons"

If two features would have the same ID after normalization:
- append a consecutive number
- Example: "color", "color2"

IMPORTANT:
- The same ID must be used consistently in "features", "tree", and "constraints".

-------------------------
HOW TO CREATE A GFM FROM TEXT
-------------------------

1. Determine the name of the product-line model.
2. Determine the root feature.
3. Identify all features and groups.
4. Determine for each element:
   - name
   - optional
   - type
5. Create the complete "features" object.
6. Create the hierarchical "tree" from it.
7. Add all cross-tree constraints in "constraints".
8. Set:
   - "conjectures": {}
   - "configurations": {}
9. Do NOT create a "checks" field.

-------------------------
OUTPUT FORMAT
-------------------------

The output must be exactly one JSON object with this structure:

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
DESCRIPTION TO PROCESS
-------------------------

{DESCRIPTION}

--------------------------
IMPORTANT
--------------------------

Answer exclusively with valid JSON. Do not output comments, code blocks, an introduction, or a closing note.
