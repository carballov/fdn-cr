"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="bg-rojo text-white font-semibold px-5 py-3 rounded-md hover:bg-rojo-oscuro print:hidden">
      Descargar o imprimir PDF
    </button>
  );
}
