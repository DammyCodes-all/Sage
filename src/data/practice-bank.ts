import type { ConceptId } from "@/lib/concepts";
import type { Language, QuestionType } from "@/lib/languages";

/**
 * PLACEHOLDER BANK — replace with the ten research items from Appendix A
 * before the pilot. These three items exist to lock the shape of the seed
 * file and cover the study's weakest concepts (boundary, initialization,
 * recursion). Every answer here has been checked by running the code.
 *
 * Questions in this file are hand-written, so they are seeded as verified.
 */

export type PracticeBankQuestion = {
  id: string;
  concept: ConceptId;
  type: QuestionType;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
};

export type PracticeBankItem = {
  id: string;
  language: Language;
  code: string;
  questions: PracticeBankQuestion[];
};

export const PRACTICE_BANK: readonly PracticeBankItem[] = [
  {
    id: "bank-python-binary-search",
    language: "python",
    code: `def search(items, target):
    low = 0
    high = len(items) - 1

    while low < high:
        mid = (low + high) // 2
        if items[mid] < target:
            low = mid + 1
        else:
            high = mid

    return low if items[low] == target else -1`,
    questions: [
      {
        id: "bank-python-binary-search-q1",
        concept: "boundary",
        type: "output",
        prompt: "What does `search([2, 4, 6, 8], 8)` return?",
        options: ["3", "2", "1", "-1"],
        correctIndex: 0,
        explanation:
          "The loop narrows the range until low and high meet at index 3. The final candidate is checked after the loop, so the last element is found rather than skipped.",
      },
      {
        id: "bank-python-binary-search-q2",
        concept: "boundary",
        type: "explain",
        prompt:
          "Why does the loop use `while low < high` instead of `while low <= high`?",
        options: [
          "It stops with one candidate left, which the return line then checks.",
          "It makes the loop run one extra time so the midpoint is checked twice.",
          "It avoids integer division and keeps the midpoint exact.",
          "It allows the function to work on an empty list without a check.",
        ],
        correctIndex: 0,
        explanation:
          "With `low < high` the range shrinks to a single index, which the return line checks once. Switching to `<=` without also changing `high = mid - 1` can leave the range unchanged when low equals high, so the loop never ends.",
      },
    ],
  },
  {
    id: "bank-python-negative-total",
    language: "python",
    code: `def total(scores):
    result = -1
    for score in scores:
        result += score
    return result

print(total([10, 20, 30]))`,
    questions: [
      {
        id: "bank-python-negative-total-q1",
        concept: "initialization",
        type: "output",
        prompt: "What does this program print?",
        options: ["59", "60", "61", "0"],
        correctIndex: 0,
        explanation:
          "The accumulator starts at -1, not 0. Adding 10, 20 and 30 gives 60, so the final result is 59 — every answer is one too low.",
      },
      {
        id: "bank-python-negative-total-q2",
        concept: "initialization",
        type: "bug",
        prompt: "Which change makes `total` return the sum of the scores?",
        options: [
          "Start `result` at 0 instead of -1.",
          "Start `result` at 1 instead of -1.",
          "Start `result` at `scores[0]` and loop over every score.",
          "Return `result + 1` after the loop.",
        ],
        correctIndex: 0,
        explanation:
          "A sum accumulator starts at 0, the identity value for addition. Starting at -1 shifts every result down by one.",
      },
    ],
  },
  {
    id: "bank-javascript-factorial",
    language: "javascript",
    code: `function factorial(n) {
  if (n <= 1) return 1;
  return n * factorial(n - 1);
}

console.log(factorial(4));`,
    questions: [
      {
        id: "bank-javascript-factorial-q1",
        concept: "recursion",
        type: "output",
        prompt: "What does this program log?",
        options: ["24", "12", "10", "4"],
        correctIndex: 0,
        explanation:
          "The calls unwind as 4 × 3 × 2 × 1. The base case returns 1 for n = 1, so the product is 24.",
      },
      {
        id: "bank-javascript-factorial-q2",
        concept: "boundary",
        type: "bug",
        prompt:
          "If the base case changes to `if (n === 0) return 1;`, which call never reaches a base case?",
        options: [
          "`factorial(-1)`",
          "`factorial(0)`",
          "`factorial(1)`",
          "`factorial(2)`",
        ],
        correctIndex: 0,
        explanation:
          "With `n === 0` as the only base case, a negative argument keeps subtracting 1 and never equals 0. `n <= 1` guards that boundary as well.",
      },
    ],
  },
];
