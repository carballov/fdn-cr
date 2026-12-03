export function Pendiente({ children }: { children: string }) {
  return (
    <span className="inline-block rounded bg-yellow-100 border border-yellow-300 px-2 py-0.5 text-xs font-semibold text-yellow-900">
      {children}
    </span>
  );
}
