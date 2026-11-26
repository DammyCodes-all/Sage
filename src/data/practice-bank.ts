import type { ConceptId } from "@/lib/concepts";
import type { Language, QuestionType } from "@/lib/languages";

import bankData from "./practice-bank.json";

/**
 * The ten research items from Appendix A of the baseline paper.
 *
 * Data lives in `practice-bank.json` so the seed script can read the same
 * file. Every answer here has been checked by running the code.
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

export const PRACTICE_BANK = bankData as unknown as readonly PracticeBankItem[];
