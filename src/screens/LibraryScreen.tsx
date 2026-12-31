import { useState } from "react";
import { searchLibrary, type Library } from "../lib/library";
import { SUBJECT_NAMES, subjectSchema, type Subject } from "../lib/schema";
import { BackButton } from "./BackButton";
import { FocusHeading } from "./FocusHeading";
import { TableView } from "./PageContent";
import { SubjectTag } from "./SubjectTag";

export function LibraryScreen({ library, onLeave }: { library: Library; onLeave: () => void }) {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<Subject | "all">("all");
  const { words, tables } = searchLibrary(library, query, subject);
  const isEmpty = library.words.length + library.tables.length === 0;

  return (
    <main>
      <BackButton onClick={onLeave}>Home</BackButton>
      <FocusHeading>Words and grammar</FocusHeading>
      {isEmpty && <p>Finish a lesson or add your own words, and they will show here.</p>}

      <div className="filters">
        <label className="field">
          Search <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="field">
          Subject{" "}
          <select value={subject} onChange={(event) => setSubject(event.target.value as Subject | "all")}>
            <option value="all">All</option>
            {subjectSchema.options.map((each) => (
              <option key={each} value={each}>
                {SUBJECT_NAMES[each]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p role="status">
        Words: {words.length}. Tables: {tables.length}.
      </p>

      <h2>Words</h2>
      <ul className="rows">
        {words.map((word) => (
          <li key={word.id}>
            <span className="word">
              <strong>{word.term}</strong> {word.script && <small lang="hi">{word.script}</small>}{" "}
              <span>{word.meaning}</span>
            </span>{" "}
            <small className="source">
              <SubjectTag subject={word.subject} /> {word.from}
            </small>
          </li>
        ))}
      </ul>

      <h2>Grammar tables</h2>
      {tables.map(({ id, table, subject: tableSubject, from }) => (
        <div key={id} className="card">
          <TableView table={table} />
          <small className="source">
            <SubjectTag subject={tableSubject} /> {from}
          </small>
        </div>
      ))}
    </main>
  );
}
