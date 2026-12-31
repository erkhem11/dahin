import { SUBJECT_NAMES, type Subject } from "../lib/schema";

// The colour always comes with the name, so nobody has to tell colours apart.
export function SubjectTag({ subject }: { subject: Subject }) {
  return (
    <span className="tag" data-subject={subject}>
      {SUBJECT_NAMES[subject]}
    </span>
  );
}
