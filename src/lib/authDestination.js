export function destination(value) {
  if (!value?.startsWith("/") || /^\/[/\\]/.test(value)) return "/";
  try {
    const url = new URL(value, "https://unishare.invalid");
    if (url.origin !== "https://unishare.invalid" || /^\/login\/?$/.test(url.pathname) || url.pathname.startsWith("//")) return "/";
    return url.pathname + url.search + url.hash;
  } catch {
    return "/";
  }
}
