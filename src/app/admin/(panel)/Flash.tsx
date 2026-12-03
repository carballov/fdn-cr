"use client";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

// Muestra el aviso ?ok=... que dejan las acciones tras redirigir.
export function Flash() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const ok = sp.get("ok");

  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(() => router.replace(pathname, { scroll: false }), 4000);
    return () => clearTimeout(t);
  }, [ok, pathname, router]);

  if (!ok) return null;
  return (
    <div role="status" className="mb-4 rounded-md bg-green-100 border border-green-300 text-green-900 px-4 py-2 text-sm font-semibold">
      {ok}
    </div>
  );
}
