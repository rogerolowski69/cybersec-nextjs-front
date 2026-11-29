export type Severity = "none" | "low" | "medium" | "high" | "critical";

/** Qualitative rating scale from the CVSS v3.1 and v4.0 specifications. */
export function cvssSeverity(score: number): Severity {
  const oneDecimal = Math.abs(score * 10 - Math.round(score * 10)) < 1e-9;
  if (!oneDecimal || score < 0 || score > 10) {
    throw new RangeError(`not a CVSS score: ${score}`);
  }
  if (score === 0) return "none";
  if (score < 4) return "low";
  if (score < 7) return "medium";
  if (score < 9) return "high";
  return "critical";
}
