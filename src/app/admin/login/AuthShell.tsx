import Image from "next/image";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <main className="flex-1 flex items-center justify-center bg-ink px-4 py-10">
      <div className="w-full max-w-sm bg-white rounded-xl p-6 shadow-xl">
        <div className="flex flex-col items-center text-center mb-6">
          <Image src="/img/logo-oscuro.webp" alt="" width={72} height={72} className="rounded-full" />
          <h1 className="font-display font-black text-2xl mt-3">{title}</h1>
          <p className="text-sm text-neutral-600">{subtitle}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
