"use client";
import { useState } from "react";

export function CopyEmails({ emails }: { emails: string[] }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      disabled={!emails.length}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(emails.join(", "));
          setDone(true);
          setTimeout(() => setDone(false), 2000);
        } catch {
          /* nada */
        }
      }}
      className="px-4 py-2.5 rounded-md bg-ink text-white text-sm font-semibold hover:bg-rojo disabled:opacity-50"
    >
      {done ? "¡Copiados!" : "Copiar todos los correos"}
    </button>
  );
}
