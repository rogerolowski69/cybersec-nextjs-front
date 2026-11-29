import { securityHeaders } from "./headers.ts";

export function nginxHeaders({ https }: { https: boolean }): string {
  const lines = securityHeaders({ https, development: false }).map(
    ({ key, value }) => `add_header ${key} "${value}" always;`,
  );
  return [
    "# Generated from src/lib/security/headers.ts by `pnpm headers`. Do not edit.",
    ...lines,
    "",
  ].join("\n");
}
