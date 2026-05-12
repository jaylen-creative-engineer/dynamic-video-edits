/**
 * Remotion staticFile() only accepts names/paths relative to public/, not absolute URLs to disk.
 * Normalizes common inputs: "clip.mp4", "public/clip.mp4", ".../repo/public/clip.mp4", file: URLs.
 */
export function normalizePublicAssetPath(input) {
  if (input == null || input === "") return "";
  let p = String(input).trim().replace(/\\/g, "/");
  if (/^file:/i.test(p)) {
    try {
      p = decodeURI(new URL(p).pathname);
    } catch {
      // keep p
    }
  }
  const marker = "/public/";
  const i = p.indexOf(marker);
  if (i !== -1) {
    return p.slice(i + marker.length);
  }
  if (p.startsWith("public/")) {
    return p.slice("public/".length);
  }
  if (p.startsWith("/") || /^[a-zA-Z]:/.test(p)) {
    const slash = p.lastIndexOf("/");
    return slash >= 0 ? p.slice(slash + 1) : p;
  }
  return p;
}
