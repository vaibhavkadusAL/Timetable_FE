import writeXlsxFile from 'write-excel-file/browser';

function sanitizeFormulaCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  const str = String(value).replace(/[\r\n]/g, ' ');
  if (/^[=+\-@\t]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function toTypedCell(rawValue, isHeader = false) {
  const safeVal = sanitizeFormulaCell(rawValue);
  if (isHeader) {
    return {
      value: String(safeVal),
      type: String,
      fontWeight: 'bold'
    };
  }
  if (typeof safeVal === 'number' && Number.isFinite(safeVal)) {
    return { value: safeVal, type: Number };
  }
  if (typeof safeVal === 'boolean') {
    return { value: safeVal, type: Boolean };
  }
  return { value: String(safeVal), type: String };
}

export async function exportRowsToXlsx({ headers, rows, sheetName = 'Sheet1', fileName = 'export.xlsx' }) {
  const safeSheet = String(sheetName || 'Sheet1').replace(/[\\/?*[\]:]/g, '_').slice(0, 31) || 'Sheet1';
  const sheetData = [
    headers.map((h) => toTypedCell(h, true)),
    ...rows.map((row) => row.map((cell) => toTypedCell(cell, false)))
  ];
  await writeXlsxFile(sheetData, { sheet: safeSheet }).toFile(fileName);
}
