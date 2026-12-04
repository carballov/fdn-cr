"use client";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import type { LiveEntry } from "@/lib/data";

const fmt = new Intl.DateTimeFormat("es-CR", { timeZone: "America/Costa_Rica", hour: "numeric", minute: "2-digit" });

// 28. Minuto a minuto: se actualiza solo cada 20 segundos mientras la cobertura está abierta.
export function LiveFeed({ postId, initial, open }: { postId: string; initial: LiveEntry[]; open: boolean }) {
  const [entries, setEntries] = useState(initial);
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => {
      browserClient()
        .from("live_entries")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: false })
        .limit(300)
        .then(({ data }) => {
          if (data) setEntries(data as LiveEntry[]);
        });
    }, 20000);
    return () => clearInterval(t);
  }, [postId, open]);

  return (
    <section aria-labelledby="envivo" className="mt-8">
      <div className="flex items-center justify-between gap-3 border-b-2 border-ink pb-2">
        <h2 id="envivo" className="rotulo text-2xl">Minuto a minuto</h2>
        {open ? (
          <span className="inline-flex items-center gap-2 rounded-full bg-rojo px-3 py-1 text-xs font-bold text-white">
            <span className="h-2 w-2 rounded-full bg-white animate-pulse" aria-hidden="true" /> EN VIVO
          </span>
        ) : (
          <span className="text-xs font-semibold text-neutral-500">Cobertura finalizada</span>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="mt-4 text-neutral-600">La cobertura empieza pronto.</p>
      ) : (
        <ol className="mt-4 space-y-3" aria-live="polite">
          {entries.map((e) => (
            <li key={e.id} className={`grid grid-cols-[3.5rem_1fr] gap-3 rounded-lg p-3 ${e.highlight ? "bg-rojo/10 border-l-4 border-rojo" : "bg-papel"}`}>
              <span className="font-display font-black text-xl text-rojo leading-none pt-0.5">{e.minute ? `${e.minute}'` : "•"}</span>
              <div>
                <p className={`whitespace-pre-line ${e.highlight ? "font-bold" : ""}`}>{e.text}</p>
                <p className="mt-1 text-xs text-neutral-500">{fmt.format(new Date(e.created_at))}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
