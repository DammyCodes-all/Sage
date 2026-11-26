/**
 * The single, shared concept list.
 *
 * Every question — generated, banked or drilled — is tagged with one of these
 * ids so that progress and weak-concept counts stay comparable across
 * languages. Keep this list fixed; add a concept only by agreement, because
 * stored responses reference these ids.
 */
export type ConceptId =
  | "loops"
  | "conditionals"
  | "boundary"
  | "initialization"
  | "recursion"
  | "strings"
  | "lists"
  | "objects"
  | "functions"
  | "scope";

export type Concept = {
  id: ConceptId;
  label: string;
  description: string;
};

export const CONCEPTS: readonly Concept[] = [
  {
    id: "loops",
    label: "Loops",
    description: "How a loop starts, stops and changes state on each pass.",
  },
  {
    id: "conditionals",
    label: "Conditionals",
    description: "Which branch runs, and why the test came out that way.",
  },
  {
    id: "boundary",
    label: "Boundary conditions",
    description: "Off-by-one errors, empty input and the edges of a range.",
  },
  {
    id: "initialization",
    label: "Initialization",
    description:
      "Starting values, accumulators and variables that begin empty or negative.",
  },
  {
    id: "recursion",
    label: "Recursion",
    description: "Base cases, recursive calls and how the stack unwinds.",
  },
  {
    id: "strings",
    label: "Strings",
    description: "Indexing, slicing, joining and comparing text.",
  },
  {
    id: "lists",
    label: "Lists and arrays",
    description: "Order, indexes, mutation and iteration over sequences.",
  },
  {
    id: "objects",
    label: "Dictionaries and objects",
    description: "Keys, values, lookup and mutation of mappings.",
  },
  {
    id: "functions",
    label: "Functions",
    description: "Arguments, return values and how calls pass data around.",
  },
  {
    id: "scope",
    label: "Scope",
    description:
      "Where a name is visible, and which binding a reference resolves to.",
  },
];

export const CONCEPT_IDS = CONCEPTS.map((concept) => concept.id) as [
  ConceptId,
  ...ConceptId[],
];

const CONCEPTS_BY_ID = new Map(
  CONCEPTS.map((concept) => [concept.id, concept]),
);

export function getConcept(id: ConceptId): Concept {
  const concept = CONCEPTS_BY_ID.get(id);
  if (!concept) {
    throw new Error(`Unknown concept: ${id}`);
  }
  return concept;
}

export function isConceptId(value: string): value is ConceptId {
  return CONCEPTS_BY_ID.has(value as ConceptId);
}
