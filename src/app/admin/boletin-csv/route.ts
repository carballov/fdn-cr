import { adminClient } from "@/lib/supabase/server";

// Celda CSV segura: entre comillas, comillas internas duplicadas y sin fórmulas
// (Excel/Sheets ejecutan celdas que empiezan con = + - @ tab o retorno).
function csvCell(value: unknown): string {
  let s = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET() {
  const ctx = await adminClient();
  if (!ctx) return new Response("No autorizado", { status: 401 });
  const { data } = await ctx.supabase.from("subscribers").select("email, created_at").order("created_at").limit(10000);
  const csv = ["correo,fecha", ...(data ?? []).map((s) => `${csvCell(s.email)},${csvCell(s.created_at)}`)].join("\r\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="suscriptores-fdn.csv"',
    },
  });
}
