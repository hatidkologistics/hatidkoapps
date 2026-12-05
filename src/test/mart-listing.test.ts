import { describe, it, expect } from "vitest";
import { martBrackets, bracketOf, normalizeListingSuggestion } from "@/lib/hatid-rules";
describe("Hatid Mart listing rules", () => {
  it("keeps the six brackets in the owner's order", () =>
    expect([...martBrackets]).toEqual([
      "Food & Drinks",
      "Groceries & Essentials",
      "Gadgets & Tech",
      "Fashion & Personal",
      "Home & Services",
      "Others",
    ]));
  it("moves older category names into their bracket", () => {
    expect(bracketOf("Food")).toBe("Food & Drinks");
    expect(bracketOf("Gadgets")).toBe("Gadgets & Tech");
  });
  it("puts an unknown AI category in Others", () =>
    expect(
      normalizeListingSuggestion({
        description: "Sariwang kakanin na gawa araw-araw.",
        category: "Pets",
        reason: "x",
      })?.category,
    ).toBe("Others"));
  it("rejects a suggestion without a real description", () =>
    expect(normalizeListingSuggestion({ description: " ", category: "Others" })).toBeNull());
});
