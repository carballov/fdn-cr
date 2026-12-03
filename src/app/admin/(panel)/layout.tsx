import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { adminClient } from "@/lib/supabase/server";
import { signOut } from "../login/actions";
import { AdminNav } from "./AdminNav";

export const metadata: Metadata = {
  title: "Panel",
  robots: { index: false, follow: false },
};

export default async function PanelLayout({ children }: LayoutProps<"/admin">) {
  const ctx = await adminClient();
  if (!ctx) redirect("/admin/login");
  const { count } = await ctx.supabase
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("read", false);

  return (
    <div className="flex-1 flex flex-col bg-neutral-100 pb-20 md:pb-0">
      <header className="bg-ink text-white sticky top-0 z-30">
        <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between gap-3">
          <Link href="/admin" className="flex items-center gap-2">
            <Image src="/img/logo-oscuro.webp" alt="" width={32} height={32} className="rounded-full" />
            <span className="font-display font-black italic">Panel FDN</span>
          </Link>
          <div className="hidden md:block">
            <AdminNav unread={count ?? 0} />
          </div>
          <div className="flex items-center gap-1 text-sm">
            <Link href="/" target="_blank" className="px-2 py-1.5 rounded hover:bg-white/10">Ver sitio</Link>
            <form action={signOut}>
              <button type="submit" className="px-2 py-1.5 rounded hover:bg-white/10">Salir</button>
            </form>
          </div>
        </div>
      </header>
      <main id="contenido" className="mx-auto w-full max-w-5xl px-4 py-6 flex-1">
        {children}
      </main>
      <div className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-ink border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
        <AdminNav unread={count ?? 0} mobile />
      </div>
    </div>
  );
}
