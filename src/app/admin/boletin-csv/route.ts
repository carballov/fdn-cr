import { adminClient } from "@/lib/supabase/server";

export async function GET() {
  const ctx = await adminClient();
  if (!ctx) return new Response("No autorizado", { status: 401 });
  const { data } = await ctx.supabase.from("subscribers").select("email, created_at").order("created_at").limit(10000);
  const csv = ["correo,fecha", ...(data ?? []).map((s) => `${s.email},${s.created_at}`)].join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="suscriptores-fdn.csv"',
    },
  });
}
