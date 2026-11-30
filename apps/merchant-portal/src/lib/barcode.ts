/**
 * Zero-dependency Code128 Barcode generation and SVG rendering utility.
 * Optimized for thermal label printers (50x30mm) and high-density barcode scanners.
 */

// Code 128 pattern widths (alternating bar, space, bar, space, bar, space)
const CODE128_PATTERNS = [
  '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
  '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
  '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
  '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
  '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
  '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
  '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
  '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
  '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
  '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
  '114131', '311141', '411131', '211412', '211214', '211232', '2331112'
];

/**
 * Generates a unique 12-digit in-store barcode (prefix '20' by default for retail).
 */
export function generateBarcode(prefix = '20'): string {
  const timestamp = Date.now().toString().slice(-6);
  const randomSuffix = Math.floor(1000 + Math.random() * 9000).toString();
  return `${prefix}${timestamp}${randomSuffix}`;
}

export interface BarcodeRenderOptions {
  height?: number;
  barWidth?: number;
  showText?: boolean;
  quietZone?: number;
}

/**
 * Encodes ASCII text into a Code 128B module string of '1's (bars) and '0's (spaces).
 */
export function encodeCode128B(text: string): string {
  const safeText = text.replace(/[^\x20-\x7E]/g, '');
  if (!safeText) return '';

  const indices = [104]; // Start Code B
  let checksum = 104;

  for (let i = 0; i < safeText.length; i++) {
    const charCode = safeText.charCodeAt(i) - 32;
    indices.push(charCode);
    checksum += (i + 1) * charCode;
  }

  indices.push(checksum % 103);
  indices.push(106); // Stop Code

  let modules = '';
  for (const idx of indices) {
    const pattern = CODE128_PATTERNS[idx];
    if (!pattern) continue;

    let isBar = true;
    for (let p = 0; p < pattern.length; p++) {
      const width = parseInt(pattern[p], 10);
      modules += (isBar ? '1' : '0').repeat(width);
      isBar = !isBar;
    }
  }

  return modules;
}

/**
 * Generates an SVG string representation of a Code 128 barcode.
 */
export function renderBarcodeSvg(text: string, options: BarcodeRenderOptions = {}): string {
  const {
    height = 50,
    barWidth = 1.5,
    showText = true,
    quietZone = 10,
  } = options;

  const modules = encodeCode128B(text);
  if (!modules) return '';

  const totalBarcodeWidth = modules.length * barWidth;
  const svgWidth = totalBarcodeWidth + quietZone * 2;
  const textHeight = showText ? 16 : 0;
  const svgHeight = height + textHeight;

  let rects = '';
  let inBar = false;
  let barStart = 0;

  for (let i = 0; i < modules.length; i++) {
    if (modules[i] === '1') {
      if (!inBar) {
        inBar = true;
        barStart = i;
      }
    } else {
      if (inBar) {
        inBar = false;
        const x = quietZone + barStart * barWidth;
        const w = (i - barStart) * barWidth;
        rects += `<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${height}" fill="#000000" />`;
      }
    }
  }

  if (inBar) {
    const x = quietZone + barStart * barWidth;
    const w = (modules.length - barStart) * barWidth;
    rects += `<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${height}" fill="#000000" />`;
  }

  const textElement = showText
    ? `<text x="${(svgWidth / 2).toFixed(2)}" y="${(height + 13).toFixed(2)}" text-anchor="middle" font-family="monospace, monospace" font-size="11" fill="#111827" letter-spacing="1">${text}</text>`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${svgWidth.toFixed(2)} ${svgHeight}" width="${svgWidth.toFixed(2)}" height="${svgHeight}" class="barcode-svg" style="display: block; margin: 0 auto; background: #ffffff;">${rects}${textElement}</svg>`;
}
