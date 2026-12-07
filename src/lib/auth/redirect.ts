export function getSafeCallbackUrl(value: string | null): string {
  if (!value) return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  if (value.includes("\\") || /^[a-zA-Z][a-zA-Z\d+\-.]*:/u.test(value)) return "/";

  try {
    const url = new URL(value, "https://secondcart.local");
    if (url.origin !== "https://secondcart.local") return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}
