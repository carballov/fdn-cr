"use client";
import { useCallback, useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import type { Poll } from "@/lib/data";

function voterId(): string {
  try {
    let id = localStorage.getItem("fdn-votante");
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem("fdn-votante", id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function PollBox({ poll }: { poll: Poll }) {
  const [counts, setCounts] = useState<number[] | null>(null);
  const [voted, setVoted] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storeKey = `fdn-voto-${poll.id}`;

  const load = useCallback(
    () =>
      browserClient()
        .rpc("poll_results", { p_poll: poll.id })
        .then(({ data }) => {
          const c = poll.options.map(() => 0);
          (data as { option_index: number; votes: number }[] | null)?.forEach((r) => (c[r.option_index] = Number(r.votes)));
          setCounts(c);
          try {
            const v = localStorage.getItem(storeKey);
            if (v !== null) setVoted(Number(v));
          } catch {
            /* nada */
          }
        }),
    [poll.id, poll.options, storeKey],
  );

  useEffect(() => {
    load();
  }, [load]);

  const vote = async (i: number) => {
    setBusy(true);
    setError(null);
    const { error: e } = await browserClient().rpc("vote_poll", { p_poll: poll.id, p_option: i, p_voter: voterId() });
    setBusy(false);
    if (e) return setError("No se pudo registrar el voto. Intente de nuevo.");
    try {
      localStorage.setItem(storeKey, String(i));
    } catch {
      /* nada */
    }
    setVoted(i);
    load();
  };

  const total = counts?.reduce((a, b) => a + b, 0) ?? 0;

  return (
    <section aria-labelledby={`encuesta-${poll.id}`} className="mt-10 rounded-lg bg-ink text-white p-5 md:p-6">
      <p className="text-xs uppercase tracking-widest text-white/60">Debate FDN</p>
      <h2 id={`encuesta-${poll.id}`} className="font-display font-black text-xl md:text-2xl mt-1">{poll.question}</h2>
      <div className="mt-4 space-y-2">
        {poll.options.map((opt, i) => {
          const pct = total ? Math.round(((counts?.[i] ?? 0) / total) * 100) : 0;
          return voted === null ? (
            <button
              key={i}
              type="button"
              disabled={busy}
              onClick={() => vote(i)}
              className="w-full text-left rounded-md border border-white/30 px-4 py-3 font-semibold hover:bg-rojo hover:border-rojo disabled:opacity-60"
            >
              {opt}
            </button>
          ) : (
            <div key={i} className="relative overflow-hidden rounded-md border border-white/20 px-4 py-3">
              <div className="absolute inset-y-0 left-0 bg-rojo/80" style={{ width: `${pct}%` }} aria-hidden="true" />
              <div className="relative flex justify-between gap-3 font-semibold">
                <span>
                  {opt} {voted === i && <span className="text-xs font-normal">(su voto)</span>}
                </span>
                <span>{pct}%</span>
              </div>
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-white/60" role="status">
        {voted === null ? "Toque una opción para votar y ver resultados." : `${total} voto${total === 1 ? "" : "s"}`}
      </p>
      {error && <p role="alert" className="mt-2 text-sm text-red-300">{error}</p>}
    </section>
  );
}
