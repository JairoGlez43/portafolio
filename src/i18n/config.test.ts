import { describe, expect, it } from "vitest";
import { isLocale, LOCALE_COOKIE } from "./config";

describe("isLocale", () => {
  it.each(["en", "es"])("accepts the supported locale %j", (value) => {
    expect(isLocale(value)).toBe(true);
  });

  // covers: AC-3 (only a value isLocale accepts may reach a redirect URL)
  it.each(["fr", "", "EN", "//evil.com", "en-US"])(
    "rejects %j",
    (value) => {
      expect(isLocale(value)).toBe(false);
    },
  );
});

describe("LOCALE_COOKIE", () => {
  // covers: AC-4 (unchanged cookie name, so returning visitors keep their choice)
  it("keeps the cookie name the locale toggle has always written", () => {
    expect(LOCALE_COOKIE).toBe("locale");
  });
});
