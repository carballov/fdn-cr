"use client";
import { useEffect } from "react";
import { browserClient } from "@/lib/supabase/browser";

// Cuenta una visita por publicación y por sesión del navegador (sin datos personales).
export function ViewTracker({ postId }: { postId: string }) {
  useEffect(() => {
    const key = `fdn-visto-${postId}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      /* sin almacenamiento: se cuenta igual */
    }
    browserClient().rpc("register_view", { p_post: postId }).then(() => {});
  }, [postId]);
  return null;
}
