const FORMULA_TRIGGER_RE = /^[\t\r\n ]*[=+\-@]/;

/**
 * Neutralizes spreadsheet formula injection (CWE-1236) and applies RFC 4180 CSV escaping.
 * Any value whose trimmed/leading-whitespace content starts with =, +, -, @ or raw tab/CR
 * is prefixed with a leading single quote so Excel/Sheets/Calc treat it as literal text.
 */
export function sanitizeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  let str = String(value);

  // Guard against leading control chars or formula triggers
  if (
    str.startsWith("\t") ||
    str.startsWith("\r") ||
    FORMULA_TRIGGER_RE.test(str)
  ) {
    str = `'${str}`;
  }

  if (
    str.includes(",") ||
    str.includes('"') ||
    str.includes("\n") ||
    str.includes("\r")
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildSafeCsv(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): string {
  const headerLine = headers.map(sanitizeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(sanitizeCsvCell).join(","));
  return [headerLine, ...bodyLines].join("\n");
}
