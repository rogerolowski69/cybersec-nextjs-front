import { writeFileSync } from "node:fs";
import { nginxHeaders } from "../src/lib/security/nginx.ts";

writeFileSync(
  "infrastructure/openresty/security-headers.conf",
  nginxHeaders({ https: false }),
);
writeFileSync(
  "infrastructure/openresty/security-headers-https.conf",
  nginxHeaders({ https: true }),
);
