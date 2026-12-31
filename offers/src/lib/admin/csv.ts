/** Quotes every cell and defuses values a spreadsheet would run as a formula. */
export function csvCell(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
}
export const toCsv = (rows: unknown[][]) => "\uFEFF" + rows.map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
