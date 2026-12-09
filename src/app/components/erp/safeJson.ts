/**
 * Safari / WebKit safe JSON response parser.
 * Reads body via `res.text()` first so non-JSON HTML error pages (HTTP 500/502/504 or auth redirects)
 * never trigger WebKit's cryptic `SyntaxError: The string did not match the expected pattern.`
 */
export async function parseJsonResponse<T = any>(res: Response): Promise<T> {
  const rawText = await res.text();
  if (!rawText || !rawText.trim()) {
    if (!res.ok) {
      throw new Error(
        `伺服器回應為空（HTTP ${res.status}${res.statusText ? " " + res.statusText : ""}）`,
      );
    }
    return {} as T;
  }
  try {
    return JSON.parse(rawText) as T;
  } catch {
    const snippet = rawText
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 180);
    throw new Error(
      `伺服器回應不是有效 JSON（HTTP ${res.status}${res.statusText ? " " + res.statusText : ""}）${snippet ? "：" + snippet : ""}`,
    );
  }
}

export async function parseJsonOrFallback<T = any>(
  res: Response,
  fallback: any = {},
): Promise<T> {
  try {
    const rawText = await res.text();
    if (!rawText || !rawText.trim()) return fallback as T;
    return JSON.parse(rawText) as T;
  } catch {
    return fallback as T;
  }
}
