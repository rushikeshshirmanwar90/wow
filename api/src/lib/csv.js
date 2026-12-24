export function toCsv(rows, columns) {
  const lines = [columns.join(',')];

  for (const row of rows) {
    const values = [];
    for (const column of columns) {
      let value = row[column];
      if (value === null || value === undefined) {
        value = '';
      } else if (value instanceof Date) {
        value = value.toISOString();
      } else {
        value = String(value);
      }

      if (
        value.startsWith('=') ||
        value.startsWith('+') ||
        value.startsWith('-') ||
        value.startsWith('@') ||
        value.startsWith('\t')
      ) {
        value = "'" + value;
      }

      if (
        value.includes(',') ||
        value.includes('"') ||
        value.includes('\r') ||
        value.includes('\n')
      ) {
        value = '"' + value.replace(/"/g, '""') + '"';
      }

      values.push(value);
    }
    lines.push(values.join(','));
  }

  return lines.join('\r\n') + '\r\n';
}
