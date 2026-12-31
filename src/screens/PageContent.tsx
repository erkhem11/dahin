import { CircuitView } from "../circuits/CircuitView";
import type { Page, Word } from "../lib/schema";

export function PageContent({ page }: { page: Page }) {
  return (
    <>
      <p className="text">{page.text}</p>
      {page.code && <pre>{page.code}</pre>}

      {page.tables.map((table, index) => (
        <TableView key={index} table={table} />
      ))}

      {page.examples.length > 0 && (
        <ul>
          {page.examples.map((example, index) => (
            <li key={index}>
              <code>{example.text}</code>: {example.meaning}
            </li>
          ))}
        </ul>
      )}

      {page.circuit && <CircuitView circuit={page.circuit} />}
    </>
  );
}

export function WordList({ words }: { words: Word[] }) {
  return (
    <ul className="rows">
      {words.map((word) => (
        <li key={word.id}>
          <span className="word">
            <strong>{word.term}</strong> {word.script && <small lang="hi">{word.script}</small>}{" "}
            <span>{word.meaning}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function TableView({ table }: { table: Page["tables"][number] }) {
  return (
    <div className="table">
      <table>
        <caption>{table.title}</caption>
        <thead>
          <tr>
            {table.headers.map((header, cell) => (
              <th key={cell}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, line) => (
            <tr key={line}>
              {row.map((text, cell) => (
                <td key={cell}>{text}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
