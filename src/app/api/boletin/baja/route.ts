import { publicClient } from "@/lib/supabase/public";

// Baja en un clic (RFC 8058): Gmail, Outlook, etc. envían un POST a la dirección de
// la cabecera List-Unsubscribe con el cuerpo "List-Unsubscribe=One-Click".
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  if (!UUID_RE.test(token)) return new Response("Enlace no válido", { status: 400 });
  const { error } = await publicClient().rpc("unsubscribe_newsletter", { p_token: token });
  if (error) {
    console.error("[boletin] baja en un clic:", error.message);
    return new Response("No se pudo procesar", { status: 500 });
  }
  return new Response("Baja procesada", { status: 200 });
}

// Si una persona abre la dirección en el navegador, la llevamos a la página con botón
// (un GET nunca da de baja: los antivirus de correo abren enlaces solos).
export function GET(request: Request) {
  const url = new URL(request.url);
  const target = new URL("/boletin/baja", url.origin);
  const token = url.searchParams.get("token");
  if (token && UUID_RE.test(token)) target.searchParams.set("token", token);
  return Response.redirect(target, 303);
}
