import { describe, it, expect } from "vitest";
import { describeNoteDraft, noteBodySchema } from "../index";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

describe("describeNoteDraft", () => {
  it("has nothing to save before the Student writes anything", () => {
    expect(describeNoteDraft("", null)).toEqual({
      length: 0,
      max: MAX_NOTE_LENGTH,
      tooLong: false,
      status: "none",
      canSave: false,
    });
  });

  it("treats a whitespace-only draft with no Note as nothing written", () => {
    const draft = describeNoteDraft("   \n ", null);
    expect(draft.status).toBe("none");
    expect(draft.length).toBe(0);
    expect(draft.canSave).toBe(false);
  });

  it("offers Save for a first draft", () => {
    const draft = describeNoteDraft("Rewatch at 4:20", null);
    expect(draft.status).toBe("unsaved");
    expect(draft.canSave).toBe(true);
  });

  it("counts the characters that will be saved, not surrounding whitespace", () => {
    expect(describeNoteDraft("  abc  ", null).length).toBe(3);
  });

  it("is saved when the draft matches the stored Note, ignoring surrounding whitespace", () => {
    const draft = describeNoteDraft("  Rewatch at 4:20\n", "Rewatch at 4:20");
    expect(draft.status).toBe("saved");
    expect(draft.canSave).toBe(false);
  });

  it("is unsaved once the draft differs from the stored Note", () => {
    const draft = describeNoteDraft("Rewatch at 4:30", "Rewatch at 4:20");
    expect(draft.status).toBe("unsaved");
    expect(draft.canSave).toBe(true);
  });

  it("does not offer Save for clearing a stored Note", () => {
    const draft = describeNoteDraft("", "Rewatch at 4:20");
    expect(draft.status).toBe("unsaved");
    expect(draft.canSave).toBe(false);
  });

  it("allows a draft exactly at the limit", () => {
    const draft = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH), null);
    expect(draft.tooLong).toBe(false);
    expect(draft.canSave).toBe(true);
  });

  it("refuses a draft one character over the limit", () => {
    const draft = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH + 1), null);
    expect(draft.length).toBe(MAX_NOTE_LENGTH + 1);
    expect(draft.tooLong).toBe(true);
    expect(draft.canSave).toBe(false);
  });
});

describe("noteBodySchema", () => {
  it("saves the trimmed body", () => {
    expect(noteBodySchema.parse("  Rewatch at 4:20\n")).toBe("Rewatch at 4:20");
  });

  it("refuses an empty body, asking the Student to write something", () => {
    const result = noteBodySchema.safeParse("   ");
    expect(result.error?.issues[0].message).toBe(
      "Write something before saving your note."
    );
  });

  it("explains that a body over the limit was not saved", () => {
    const result = noteBodySchema.safeParse("a".repeat(MAX_NOTE_LENGTH + 1));
    expect(result.error?.issues[0].message).toBe(
      `Your note is over ${MAX_NOTE_LENGTH.toLocaleString("en")} characters, so it was not saved.`
    );
  });

  it("refuses a body one character over the limit", () => {
    expect(
      noteBodySchema.safeParse("a".repeat(MAX_NOTE_LENGTH + 1)).success
    ).toBe(false);
    expect(noteBodySchema.safeParse("a".repeat(MAX_NOTE_LENGTH)).success).toBe(
      true
    );
  });
});
