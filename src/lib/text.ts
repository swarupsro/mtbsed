const FORMULA_PREFIX = /^[=+\-@]/;

export function sanitizeText(value: unknown, maxLength = 5000): string {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function normalizeKey(value: unknown): string {
  return sanitizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function hasValue(value: unknown): boolean {
  return sanitizeText(value).length > 0;
}

export function uniq(values: Array<string | undefined | null>): string[] {
  return Array.from(
    new Set(
      values
        .map((value) => sanitizeText(value))
        .filter((value) => value.length > 0)
    )
  );
}

export function safeExcelCell(value: unknown): string {
  const text = sanitizeText(value);
  return FORMULA_PREFIX.test(text) ? `'${text}` : text;
}

export function splitList(value: unknown): string[] {
  return uniq(
    sanitizeText(value)
      .split(/[,;|/\n]+/g)
      .map((item) => item.trim())
  );
}
