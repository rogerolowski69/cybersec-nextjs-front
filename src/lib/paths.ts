/** Prefixes a file in public/ with the deployment base path. Links use <Link>. */
export const asset = (path: string): string =>
  `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
