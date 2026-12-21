import {
  describeNoteDraft as describe,
  noteBodySchema as schema,
  type NoteDraft,
} from "./lib/note-draft";

export type { NoteDraft } from "./lib/note-draft";

/**
 * The rule a Note's body must meet to save. The route parses the posted body
 * with it, and `describeNoteDraft` uses it to decide whether Save is on.
 */
export const noteBodySchema = schema;

/**
 * What the Lesson page's Note editor shows for a draft: the character count
 * against the limit, whether it matches the saved Note, and whether Save is on.
 * Pass `null` for `savedBody` when the Student has no Note on the Lesson.
 */
export function describeNoteDraft(
  draft: string,
  savedBody: string | null
): NoteDraft {
  return describe(draft, savedBody);
}
