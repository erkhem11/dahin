import type { Lesson } from "../lib/schema";

type Page = Lesson["pages"][number];

export function PageContent({ page }: { page: Page }) {
  return (
    <>
      <p className="text">{page.text}</p>
      {page.code && <pre>{page.code}</pre>}

      {page.words.length > 0 && (
        <ul>
          {page.words.map((word, index) => (
            <li key={index}>
              <strong>{word.term}</strong> {word.script && <small>{word.script}</small>} {word.meaning}
            </li>
          ))}
        </ul>
      )}

      {page.tables.map((table, index) => (
        <table key={index}>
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
    </>
  );
}
