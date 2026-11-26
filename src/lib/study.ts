/**
 * Research-instrument constants.
 *
 * TODO(research team): confirm the exact four AI-use options and the level
 * wording against the questionnaire used in the baseline study. The ids are
 * stored in the database, so any change needs a small data migration.
 */

export const AI_USE_OPTIONS = [
  { id: "never", label: "Never" },
  { id: "rarely", label: "Rarely" },
  { id: "sometimes", label: "Sometimes" },
  { id: "often", label: "Often" },
] as const;

export type AiUseFrequency = (typeof AI_USE_OPTIONS)[number]["id"];
export const AI_USE_IDS = AI_USE_OPTIONS.map((option) => option.id) as [
  AiUseFrequency,
  ...AiUseFrequency[],
];

export const LEVEL_OPTIONS = [
  { id: "100", label: "100 level" },
  { id: "200", label: "200 level" },
  { id: "300", label: "300 level" },
  { id: "400", label: "400 level" },
  { id: "500", label: "500 level" },
  { id: "postgraduate", label: "Postgraduate" },
  { id: "prefer_not_to_say", label: "Prefer not to say" },
] as const;

export type Level = (typeof LEVEL_OPTIONS)[number]["id"];
export const LEVEL_IDS = LEVEL_OPTIONS.map((option) => option.id) as [
  Level,
  ...Level[],
];

export function aiUseLabel(id: AiUseFrequency): string {
  return AI_USE_OPTIONS.find((option) => option.id === id)?.label ?? id;
}

export function levelLabel(id: string): string {
  return LEVEL_OPTIONS.find((option) => option.id === id)?.label ?? id;
}
