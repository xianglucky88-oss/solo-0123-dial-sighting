import { node } from './dom.js';
export function showTable(table, headings, rows) {
  const header = node('thead');
  const titles = node('tr');
  for (const label of headings) {
    const cell = node('th', label);
    cell.scope = 'col';
    titles.append(cell);
  }
  header.append(titles);
  const body = node('tbody');
  for (const values of rows) {
    const row = node('tr');
    row.append(...values.map(value => node('td', value ?? '—')));
    body.append(row);
  }
  table.replaceChildren(header, body);
}
