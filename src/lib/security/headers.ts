/**
 * Single source for the security policy. next.config.ts, the static preview
 * server, the CSP injector and the tests all read it. The OpenResty snippet
 * in infrastructure/openresty is generated from it.
 */
export type PolicyContext = { https: boolean; development: boolean };

type Directives = Record<string, string[]>;

function baseDirectives(): Directives {
  return {
    "default-src": ["'self'"],
    "script-src": ["'self'"],
    "style-src": ["'self'"],
    "img-src": ["'self'", "data:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'"],
    "media-src": ["'self'"],
    "worker-src": ["'self'"],
    "manifest-src": ["'self'"],
    "frame-src": ["'none'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
  };
}

const serialise = (directives: Directives): string =>
  Object.entries(directives)
    .map(([name, values]) => [name, ...values].join(" "))
    .join("; ")
    .concat(";");

/**
 * Per-document policy delivered in a <meta> element: scripts are limited to
 * same-origin files and the exact inline blocks present at build time.
 */
export function documentPolicy(scriptHashes: string[]): string {
  const directives = baseDirectives();
  directives["script-src"] = ["'self'", ...scriptHashes];
  return serialise(directives);
}

/**
 * Response-header policy. It has to tolerate inline scripts because one header
 * serves every page; browsers enforce the intersection with the per-document
 * policy, so inline execution still requires a matching hash on built pages.
 */
export function headerPolicy({ https, development }: PolicyContext): string {
  const directives = baseDirectives();
  directives["script-src"] = ["'self'", "'unsafe-inline'"];
  directives["frame-ancestors"] = ["'none'"];
  if (development) {
    directives["script-src"].push("'unsafe-eval'");
    directives["style-src"] = ["'self'", "'unsafe-inline'"];
    directives["connect-src"] = ["'self'", "ws:", "wss:"];
  }
  if (https) directives["upgrade-insecure-requests"] = [];
  return serialise(directives);
}

export function securityHeaders(
  context: PolicyContext,
): { key: string; value: string }[] {
  const headers = [
    { key: "Content-Security-Policy", value: headerPolicy(context) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value:
        "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
    },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ];
  if (context.https) {
    // No includeSubDomains or preload: both are the domain owner's decision.
    headers.push({ key: "Strict-Transport-Security", value: "max-age=31536000" });
  }
  return headers;
}
