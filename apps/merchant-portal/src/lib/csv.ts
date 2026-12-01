export type CsvReportMetadataRow = [label: string, value: string | number];

export interface CsvReportOptions {
  filename: string;
  title: string;
  headerRows?: CsvReportMetadataRow[];
  columns: string[];
  rows: unknown[][];
  summaryTitle?: string;
  summaryRows?: CsvReportMetadataRow[];
  footerLines?: string[];
}

/**
 * Neutralizes spreadsheet formula-injection triggers and applies RFC 4180 CSV escaping.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }

  let text = String(value);

  // Prefix cells starting with spreadsheet formula characters to block formula execution
  if (/^[=+\-@\t\r]/.test(text)) {
    text = `'${text}`;
  }

  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

/**
 * Serializes structured CSV lines with UTF-8 BOM and triggers a browser file download.
 */
function downloadCsvLines(filename: string, lines: unknown[][]): void {
  const serialized = lines.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const csvContent = `\uFEFF${serialized}`;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Generates a flat UTF-8 BOM CSV file from column headers and rows.
 */
export function exportToCsv(
  filename: string,
  headers: string[],
  rows: unknown[][]
): void {
  downloadCsvLines(filename, [headers, ...rows]);
}

/**
 * Generates a structured business CSV report with identifications, header metadata,
 * table body, summary totals, and footer sign-off.
 */
export function exportReportCsv({
  filename,
  title,
  headerRows = [],
  columns,
  rows,
  summaryTitle,
  summaryRows = [],
  footerLines = [],
}: CsvReportOptions): void {
  const lines: unknown[][] = [[title]];

  for (const [label, value] of headerRows) {
    lines.push([label, value]);
  }

  // Visual separator between report identification header and data table
  lines.push([]);
  lines.push(columns);
  for (const row of rows) {
    lines.push(row);
  }

  if (summaryRows.length > 0 || footerLines.length > 0) {
    lines.push([]);
  }

  if (summaryRows.length > 0) {
    if (summaryTitle) {
      lines.push([summaryTitle]);
    }
    for (const [label, value] of summaryRows) {
      lines.push([label, value]);
    }
  }

  if (footerLines.length > 0) {
    if (summaryRows.length > 0) {
      lines.push([]);
    }
    for (const line of footerLines) {
      lines.push([line]);
    }
  }

  downloadCsvLines(filename, lines);
}
