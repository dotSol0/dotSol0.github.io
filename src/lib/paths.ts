/**
 * Adds the site's sub-path to a local path ("/design/x.jpg" becomes
 * "/repo/design/x.jpg"). Next's <Link> does this itself; plain <a>, <img> and
 * CSS urls need it done here. Other URLs pass through unchanged.
 */
export function withBase(path: string): string {
  const local = path.startsWith("/") && !path.startsWith("//");
  return local ? `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}` : path;
}
