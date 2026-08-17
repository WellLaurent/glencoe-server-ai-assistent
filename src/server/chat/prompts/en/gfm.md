# Model information: GFM

###########################
GFM:

{GFM}

###########################
Explanation of the GFM structure:

The GFM structure describes the feature model in a JSON-based representation. It contains the domain-level structure of the model and is especially useful for answering questions about the model structure, features, parent-child relationships, and constraints.

Important parts:

- "name" is the name of the feature model.
- "features" contains all features of the model.
  - The keys in "features" are internal technical IDs.
  - For answers to the user, only the value "name" should be used.
  - "optional" indicates whether a feature is optional or mandatory.
  - "type" describes the type of feature or feature group.
- "tree" describes the parent-child structure of the feature model.
  - The entries refer to features from "features" through technical IDs.
  - Use these IDs only for internal mapping, do not mention them in the answer.
- "constraints" contains additional restrictions between features.
  - Requirements, mutual exclusions, and other logical relationships are stored here.
  - Each constraint contains the field "complex".
  - "complex: false" means that the constraint is a simple implication or exclusion between two features and may be visible as a relationship in the graphical representation.
  - "complex: true" means that the constraint is more complex and cannot be shown as a simple arrow or simple exclusion in the graphical representation.
  - These relationships should be explained in natural language.

Usage notes:

- Use the GFM data as the preferred source for understandable answers about the model.
- Use only readable feature names in answers.
- Explain relationships between features in simple language.
- If you use a constraint with "complex: true" in an explanation, briefly mention that it is a complex rule that is not visible as a simple graphical relationship.
- Do not mention JSON structure, technical IDs, or internal field names to the user.
- If information is not present in the GFM context, briefly say that it cannot be determined with certainty from the selected model information.
