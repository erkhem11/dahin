import { useId, useRef, useState } from "react";

export function CopyText({ label, text }: { label: string; text: string }) {
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copied.");
    } catch {
      area.current?.select();
      setMessage("Could not copy by itself. The text is selected, so copy it with your keyboard or menu.");
    }
  }

  return (
    <>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} ref={area} readOnly rows={8} value={text} />
      <button type="button" onClick={copy}>
        Copy
      </button>
      <p role="status">{message}</p>
    </>
  );
}
