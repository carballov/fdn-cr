"use client";
import { useEffect } from "react";
import { trackView } from "@/app/actions/participacion";

// Cuenta una visita por publicación. El servidor deduplica por visitante y día (B-02);
// sessionStorage solo evita llamadas repetidas en la misma pestaña.
export function ViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `fdn-visto-${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* sin almacenamiento: se cuenta igual */
    }
    trackView(postId).catch(() => {});
  }, [postId]);
  return null;
}
