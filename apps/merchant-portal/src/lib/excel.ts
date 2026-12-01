export type ExcelCellValue = string | number | boolean | null | undefined;

export type ExcelCellTone = 'default' | 'positive' | 'muted';

export interface ExcelStyledCell {
  value: ExcelCellValue;
  tone?: ExcelCellTone;
  align?: 'left' | 'center' | 'right';
}

export type ExcelRowCell = ExcelCellValue | ExcelStyledCell;

export interface ExcelColumnSpec {
  header: string;
  minWidth?: number;
  maxWidth?: number;
  align?: 'left' | 'center' | 'right';
}

export interface ExcelMetadataRow {
  label: string;
  value: ExcelCellValue;
}

export interface BrandedExcelReportOptions {
  filename: string;
  sheetName?: string;
  title: string;
  subtitle?: string;
  metadataRows?: ExcelMetadataRow[];
  columns: ExcelColumnSpec[];
  rows: ExcelRowCell[][];
  summaryTitle?: string;
  summaryRows?: ExcelMetadataRow[];
  footerLines?: string[];
}

const STYLE = {
  DEFAULT: 0,
  BANNER_TITLE: 1,
  META_LABEL: 2,
  META_VALUE: 3,
  TABLE_HEADER_LEFT: 4,
  TABLE_HEADER_CENTER: 5,
  DATA_LEFT_EVEN: 6,
  DATA_LEFT_ODD: 7,
  DATA_CENTER_EVEN: 8,
  DATA_CENTER_ODD: 9,
  STATUS_POSITIVE: 10,
  STATUS_MUTED: 11,
  SECTION_HEADER: 12,
  SUMMARY_LABEL: 13,
  SUMMARY_VALUE: 14,
  FOOTER: 15,
} as const;

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

interface ZipEntry {
  name: string;
  data: Uint8Array;
}

/**
 * Builds an uncompressed (STORE) PKZIP archive directly in memory for OOXML (.xlsx).
 */
function buildZipArchive(entries: ZipEntry[]): Uint8Array {
  const encoder = new TextEncoder();
  const localParts: Uint8Array[] = [];
  const centralParts: Uint8Array[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encoder.encode(entry.name);
    const data = entry.data;
    const crc = crc32(data);

    // Local file header (30 bytes + name)
    const localHeader = new Uint8Array(30 + nameBytes.length);
    const ldv = new DataView(localHeader.buffer);
    ldv.setUint32(0, 0x04034b50, true);
    ldv.setUint16(4, 20, true); // Version needed to extract (2.0)
    ldv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    ldv.setUint16(8, 0, true); // Compression: STORE
    ldv.setUint16(10, 0, true);
    ldv.setUint16(12, 0, true);
    ldv.setUint32(14, crc, true);
    ldv.setUint32(18, data.length, true);
    ldv.setUint32(22, data.length, true);
    ldv.setUint16(26, nameBytes.length, true);
    ldv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, data);

    // Central directory header (46 bytes + name)
    const centralHeader = new Uint8Array(46 + nameBytes.length);
    const cdv = new DataView(centralHeader.buffer);
    cdv.setUint32(0, 0x02014b50, true);
    cdv.setUint16(4, 20, true);
    cdv.setUint16(6, 20, true);
    cdv.setUint16(8, 0x0800, true);
    cdv.setUint16(10, 0, true);
    cdv.setUint16(12, 0, true);
    cdv.setUint16(14, 0, true);
    cdv.setUint32(16, crc, true);
    cdv.setUint32(20, data.length, true);
    cdv.setUint32(24, data.length, true);
    cdv.setUint16(28, nameBytes.length, true);
    cdv.setUint16(30, 0, true);
    cdv.setUint16(32, 0, true);
    cdv.setUint16(34, 0, true);
    cdv.setUint16(36, 0, true);
    cdv.setUint32(38, 0, true);
    cdv.setUint32(42, offset, true);
    centralHeader.set(nameBytes, 46);

    centralParts.push(centralHeader);
    offset += localHeader.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
  const eocd = new Uint8Array(22);
  const edv = new DataView(eocd.buffer);
  edv.setUint32(0, 0x06054b50, true);
  edv.setUint16(4, 0, true);
  edv.setUint16(6, 0, true);
  edv.setUint16(8, entries.length, true);
  edv.setUint16(10, entries.length, true);
  edv.setUint32(12, centralSize, true);
  edv.setUint32(16, offset, true);
  edv.setUint16(20, 0, true);

  const totalSize = offset + centralSize + eocd.length;
  const output = new Uint8Array(totalSize);
  let cursor = 0;

  for (const part of localParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  for (const part of centralParts) {
    output.set(part, cursor);
    cursor += part.length;
  }
  output.set(eocd, cursor);

  return output;
}

function escapeXml(value: string): string {
  // Strip illegal XML 1.0 control characters before entity encoding
  const sanitized = value.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '');
  return sanitized
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colIndexToLetter(index: number): string {
  let result = '';
  let n = index + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

function cellRef(colIndex: number, rowNumber: number): string {
  return `${colIndexToLetter(colIndex)}${rowNumber}`;
}

function sanitizeSheetName(name: string): string {
  const cleaned = name.replace(/[:\\/?*\[\]]/g, '').trim();
  return (cleaned || 'Report').slice(0, 31);
}

function isStyledCell(cell: ExcelRowCell): cell is ExcelStyledCell {
  return typeof cell === 'object' && cell !== null && 'value' in cell;
}

function normalizeCell(cell: ExcelRowCell): ExcelStyledCell {
  if (isStyledCell(cell)) {
    return cell;
  }
  return { value: cell };
}

function formatCellXml(ref: string, value: ExcelCellValue, styleId: number): string {
  if (value === null || value === undefined || value === '') {
    return `<c r="${ref}" s="${styleId}"/>`;
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return `<c r="${ref}" s="${styleId}" t="n"><v>${value}</v></c>`;
  }
  const str = typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value);
  return `<c r="${ref}" s="${styleId}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(str)}</t></is></c>`;
}

function buildStylesXml(): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="7">
    <font><sz val="10"/><color rgb="FF0F172A"/><name val="Calibri"/></font>
    <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF334155"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF047857"/><name val="Calibri"/></font>
    <font><b/><sz val="10"/><color rgb="FF475569"/><name val="Calibri"/></font>
    <font><i/><sz val="9"/><color rgb="FF475569"/><name val="Calibri"/></font>
  </fonts>
  <fills count="9">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF1E293B"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF8FAFC"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFECFDF5"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/></patternFill></fill>
  </fills>
  <borders count="4">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFCBD5E1"/></left>
      <right style="thin"><color rgb="FFCBD5E1"/></right>
      <top style="thin"><color rgb="FFCBD5E1"/></top>
      <bottom style="thin"><color rgb="FFCBD5E1"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FF1E293B"/></left>
      <right style="thin"><color rgb="FF1E293B"/></right>
      <top style="thin"><color rgb="FF1E293B"/></top>
      <bottom style="thin"><color rgb="FF1E293B"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFE2E8F0"/></left>
      <right style="thin"><color rgb="FFE2E8F0"/></right>
      <top style="thin"><color rgb="FFE2E8F0"/></top>
      <bottom style="thin"><color rgb="FFE2E8F0"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="16">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="8" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="8" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="4" fillId="6" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="5" fillId="4" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="right" vertical="center" indent="1"/>
    </xf>
    <xf numFmtId="0" fontId="6" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center"/>
    </xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
</styleSheet>`;
}

function computeColumnWidths(
  columns: ExcelColumnSpec[],
  rows: ExcelRowCell[][],
  metadataRows: ExcelMetadataRow[],
  summaryRows: ExcelMetadataRow[]
): number[] {
  const widths = columns.map((col, idx) => {
    let maxLen = col.header.length;

    // Ensure metadata/summary labels fit comfortably in column A and B
    if (idx === 0) {
      for (const meta of [...metadataRows, ...summaryRows]) {
        maxLen = Math.max(maxLen, Math.min(meta.label.length, 24));
      }
    }

    for (const row of rows) {
      const cell = row[idx];
      const normalized = normalizeCell(cell);
      const valStr =
        normalized.value === null || normalized.value === undefined
          ? ''
          : String(normalized.value);
      maxLen = Math.max(maxLen, valStr.length);
    }

    const padded = maxLen + 5;
    const minW = col.minWidth ?? 8;
    const maxW = col.maxWidth ?? 44;
    return Math.max(minW, Math.min(padded, maxW));
  });

  // Guarantee metadata labels in col 0 + col 1 (merged or wide) never clip
  const longestMetaLabel = Math.max(
    0,
    ...metadataRows.map((m) => m.label.length),
    ...summaryRows.map((s) => s.label.length)
  );
  if (widths.length >= 2 && widths[0] + widths[1] < longestMetaLabel + 6) {
    widths[1] = Math.max(widths[1], longestMetaLabel + 6 - widths[0]);
  }

  return widths;
}

/**
 * Generates the binary OOXML (.xlsx) buffer for a branded, official business report.
 */
export function buildBrandedExcelWorkbookBuffer({
  sheetName = 'Report',
  title,
  metadataRows = [],
  columns,
  rows,
  summaryTitle,
  summaryRows = [],
  footerLines = [],
}: BrandedExcelReportOptions): Uint8Array {
  const colCount = Math.max(columns.length, 3);
  const lastColLetter = colIndexToLetter(colCount - 1);
  const colWidths = computeColumnWidths(columns, rows, metadataRows, summaryRows);

  const rowXmls: string[] = [];
  const merges: string[] = [];
  let currentRow = 1;

  // Helper to emit a full-width merged banner/footer row with consistent borders
  const pushMergedFullRow = (
    text: string,
    styleId: number,
    height: number
  ): void => {
    const r = currentRow++;
    const cells: string[] = [];
    for (let c = 0; c < colCount; c++) {
      cells.push(formatCellXml(cellRef(c, r), c === 0 ? text : '', styleId));
    }
    rowXmls.push(`<row r="${r}" ht="${height}" customHeight="1">${cells.join('')}</row>`);
    merges.push(`${cellRef(0, r)}:${cellRef(colCount - 1, r)}`);
  };

  // 1. Top Branded Title Banner
  pushMergedFullRow(title, STYLE.BANNER_TITLE, 32);

  // 2. Identification & Document Metadata Card
  // Uses columns A:B merged for label when col 0 is narrow (#), and C..end merged for value
  const labelEndCol = colCount >= 4 ? 1 : 0;
  const valueStartCol = labelEndCol + 1;

  for (const meta of metadataRows) {
    const r = currentRow++;
    const cells: string[] = [];
    for (let c = 0; c < colCount; c++) {
      if (c <= labelEndCol) {
        cells.push(formatCellXml(cellRef(c, r), c === 0 ? meta.label : '', STYLE.META_LABEL));
      } else {
        cells.push(
          formatCellXml(cellRef(c, r), c === valueStartCol ? meta.value : '', STYLE.META_VALUE)
        );
      }
    }
    rowXmls.push(`<row r="${r}" ht="20" customHeight="1">${cells.join('')}</row>`);
    if (labelEndCol > 0) {
      merges.push(`${cellRef(0, r)}:${cellRef(labelEndCol, r)}`);
    }
    if (colCount - 1 > valueStartCol) {
      merges.push(`${cellRef(valueStartCol, r)}:${cellRef(colCount - 1, r)}`);
    }
  }

  // Blank spacer row
  rowXmls.push(`<row r="${currentRow++}" ht="12" customHeight="1"/>`);

  // 3. Table Header Row
  const headerRowNum = currentRow++;
  const headerCells = columns.map((col, c) => {
    const style = col.align === 'center' ? STYLE.TABLE_HEADER_CENTER : STYLE.TABLE_HEADER_LEFT;
    return formatCellXml(cellRef(c, headerRowNum), col.header, style);
  });
  rowXmls.push(
    `<row r="${headerRowNum}" ht="26" customHeight="1">${headerCells.join('')}</row>`
  );

  // 4. Data Rows (with alternating zebra styling and semantic status tones)
  rows.forEach((rawRow, rowIdx) => {
    const r = currentRow++;
    const isEven = rowIdx % 2 === 0;
    const cells = columns.map((col, c) => {
      const cell = normalizeCell(rawRow[c]);
      const align = cell.align ?? col.align ?? 'left';

      let styleId: number;
      if (cell.tone === 'positive') {
        styleId = STYLE.STATUS_POSITIVE;
      } else if (cell.tone === 'muted') {
        styleId = STYLE.STATUS_MUTED;
      } else if (align === 'center') {
        styleId = isEven ? STYLE.DATA_CENTER_EVEN : STYLE.DATA_CENTER_ODD;
      } else {
        styleId = isEven ? STYLE.DATA_LEFT_EVEN : STYLE.DATA_LEFT_ODD;
      }

      return formatCellXml(cellRef(c, r), cell.value, styleId);
    });
    rowXmls.push(`<row r="${r}" ht="22" customHeight="1">${cells.join('')}</row>`);
  });

  // 5. Summary Section
  if (summaryRows.length > 0) {
    rowXmls.push(`<row r="${currentRow++}" ht="12" customHeight="1"/>`);

    const summaryWidth = Math.min(colCount, 3);
    const summaryLabelEnd = summaryWidth >= 3 ? 1 : 0;
    const summaryValueCol = summaryLabelEnd + 1;

    if (summaryTitle) {
      const r = currentRow++;
      const cells: string[] = [];
      for (let c = 0; c < summaryWidth; c++) {
        cells.push(formatCellXml(cellRef(c, r), c === 0 ? summaryTitle : '', STYLE.SECTION_HEADER));
      }
      rowXmls.push(`<row r="${r}" ht="22" customHeight="1">${cells.join('')}</row>`);
      if (summaryWidth > 1) {
        merges.push(`${cellRef(0, r)}:${cellRef(summaryWidth - 1, r)}`);
      }
    }

    for (const item of summaryRows) {
      const r = currentRow++;
      const cells: string[] = [];
      for (let c = 0; c < summaryWidth; c++) {
        if (c <= summaryLabelEnd) {
          cells.push(formatCellXml(cellRef(c, r), c === 0 ? item.label : '', STYLE.SUMMARY_LABEL));
        } else {
          cells.push(
            formatCellXml(cellRef(c, r), c === summaryValueCol ? item.value : '', STYLE.SUMMARY_VALUE)
          );
        }
      }
      rowXmls.push(`<row r="${r}" ht="20" customHeight="1">${cells.join('')}</row>`);
      if (summaryLabelEnd > 0) {
        merges.push(`${cellRef(0, r)}:${cellRef(summaryLabelEnd, r)}`);
      }
    }
  }

  // 6. Official Footer Banner
  if (footerLines.length > 0) {
    rowXmls.push(`<row r="${currentRow++}" ht="12" customHeight="1"/>`);
    for (const line of footerLines) {
      pushMergedFullRow(line, STYLE.FOOTER, 22);
    }
  }

  const lastRowNum = currentRow - 1;
  const colsXml = colWidths
    .map(
      (w, idx) =>
        `<col min="${idx + 1}" max="${idx + 1}" width="${w.toFixed(2)}" customWidth="1"/>`
    )
    .join('');

  const mergeXml =
    merges.length > 0
      ? `<mergeCells count="${merges.length}">${merges
          .map((ref) => `<mergeCell ref="${ref}"/>`)
          .join('')}</mergeCells>`
      : '';

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
  <dimension ref="A1:${lastColLetter}${lastRowNum}"/>
  <sheetViews>
    <sheetView workbookViewId="0"/>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="20"/>
  <cols>${colsXml}</cols>
  <sheetData>${rowXmls.join('')}</sheetData>
  ${mergeXml}
  <pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0" paperSize="9"/>
</worksheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${escapeXml(sanitizeSheetName(sheetName))}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const encoder = new TextEncoder();
  return buildZipArchive([
    { name: '[Content_Types].xml', data: encoder.encode(contentTypesXml) },
    { name: '_rels/.rels', data: encoder.encode(rootRelsXml) },
    { name: 'xl/workbook.xml', data: encoder.encode(workbookXml) },
    { name: 'xl/_rels/workbook.xml.rels', data: encoder.encode(workbookRelsXml) },
    { name: 'xl/styles.xml', data: encoder.encode(buildStylesXml()) },
    { name: 'xl/worksheets/sheet1.xml', data: encoder.encode(sheetXml) },
  ]);
}

/**
 * Generates and downloads a branded Excel (.xlsx) report file in the browser.
 */
export function exportBrandedExcelReport(options: BrandedExcelReportOptions): void {
  const buffer = buildBrandedExcelWorkbookBuffer(options);
  const blob = new Blob([buffer.buffer as ArrayBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  const filename = options.filename.endsWith('.xlsx')
    ? options.filename
    : `${options.filename.replace(/\.csv$/i, '')}.xlsx`;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}
