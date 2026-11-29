import { describe, expect, it } from "vitest";
import { securityTxt } from "../../src/lib/security/security-txt.ts";

const base = {
  siteUrl: "https://example.org/lab",
  now: new Date("2026-01-01T00:00:00.000Z"),
};

describe("securityTxt", () => {
  it("returns nothing without a contact", () => {
    expect(securityTxt({ ...base, email: "", reportUrl: "" })).toBeNull();
  });

  it("accepts a reporting page as the only contact", () => {
    const text = securityTxt({
      ...base,
      email: "",
      reportUrl: "https://code.example/report",
    });
    expect(text).toBe(
      [
        "Contact: https://code.example/report",
        "Expires: 2026-06-30T00:00:00.000Z",
        "Preferred-Languages: en",
        "Canonical: https://example.org/lab/.well-known/security.txt",
        "Policy: https://example.org/lab/security/",
        "",
      ].join("\n"),
    );
  });

  it("lists a configured address before the reporting page", () => {
    const text = securityTxt({
      ...base,
      email: "security@example.org",
      reportUrl: "https://code.example/report",
    });
    expect(text?.split("\n").slice(0, 2)).toEqual([
      "Contact: mailto:security@example.org",
      "Contact: https://code.example/report",
    ]);
  });

  it("refuses a reporting page that is not https", () => {
    expect(() =>
      securityTxt({ ...base, email: "", reportUrl: "http://code.example/r" }),
    ).toThrow("https");
  });
});
