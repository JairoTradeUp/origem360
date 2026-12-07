export type Table = { headers: string[]; rows: (string | number)[][] };
const mime = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function workbookBlob(table: Table) {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Origem 360', { views: [{ state: 'frozen', ySplit: 1 }] });
  sheet.addRow(table.headers).font = { bold: true };
  sheet.addRows(table.rows);
  sheet.columns.forEach((column, index) => { column.width = Math.max(16, table.headers[index].length + 3); });
  const buffer = await workbook.xlsx.writeBuffer();
  return new Blob([new Uint8Array(buffer as ArrayBuffer)], { type: mime });
}

export async function downloadTable(filename: string, format: 'XLSX' | 'CSV', table: Table) {
  if (format === 'XLSX') {
    downloadBlob(filename, await workbookBlob(table));
    return;
  }
  const quote = (cell: string | number) => {
    const value = String(cell);
    const safe = typeof cell === 'string' && /^[\t\r\n=+\-@]/.test(value) ? "'" + value : value;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const csv = [table.headers, ...table.rows].map(row => row.map(quote).join(';')).join('\r\n');
  downloadBlob(filename, new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }));
}

export async function readWorkbook(buffer: ArrayBuffer) {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const sheet = workbook.worksheets[0];
  if (!sheet) throw new Error('A planilha está vazia.');
  const headers = Array.from({ length: sheet.columnCount }, (_, i) => sheet.getRow(1).getCell(i + 1).text.trim());
  const rows: { line: number; values: Record<string, string> }[] = [];
  sheet.eachRow((row, line) => {
    if (line === 1) return;
    const values = Object.fromEntries(headers.flatMap((header, i) => header ? [[header, row.getCell(i + 1).text.trim()]] : []));
    if (Object.values(values).some(Boolean)) rows.push({ line, values });
  });
  return { headers, rows };
}

