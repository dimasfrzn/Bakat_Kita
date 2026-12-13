const INTERNAL_REDIRECT_ORIGIN = "https://bakatkita.invalid";

export function buildLoginRedirect(path, searchParams = {}) {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(searchParams)) {
    if (typeof value === "string") query.set(key, value);
    else if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === "string") query.append(key, item);
      }
    }
  }

  const suffix = query.size ? `?${query.toString()}` : "";
  return `/login?next=${encodeURIComponent(`${path}${suffix}`)}`;
}

export function sanitizeInternalRedirect(value, fallback = "/dashboard") {
  if (
    typeof value !== "string" ||
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001f\u007f]/.test(value)
  ) {
    return fallback;
  }

  try {
    const target = new URL(value, INTERNAL_REDIRECT_ORIGIN);
    if (target.origin !== INTERNAL_REDIRECT_ORIGIN) return fallback;
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return fallback;
  }
}
