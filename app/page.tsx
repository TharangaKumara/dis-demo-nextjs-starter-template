const layers = [
  {
    number: "01",
    title: "Build the interface",
    description:
      "Create your service journey with Next.js App Router and TypeScript.",
    path: "app/",
  },
  {
    number: "02",
    title: "Add a secure BFF",
    description:
      "Proxy browser requests through server-side Route Handlers in your application.",
    path: "app/api/",
  },
  {
    number: "03",
    title: "Connect to DIS",
    description:
      "Call subscribed APIs with credentials that never leave the server.",
    path: "lib/dis-gateway.ts",
  },
];

export default function Home() {
  return (
    <div className="min-h-dvh bg-paper">
      <header className="border-b border-ink/10 px-6 py-5">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
          <span className="font-mono text-sm font-medium tracking-tight">
            DIS / NEXT.JS
          </span>
          <span className="rounded-full border border-live/25 bg-live/5 px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-live">
            Starter template
          </span>
        </div>
      </header>

      <main>
        <section className="border-b border-ink/10 px-6 py-20 sm:py-28">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal">
                GovTech Sri Lanka
              </p>
              <h1 className="mt-5 max-w-3xl font-display text-5xl leading-[0.96] tracking-tight sm:text-7xl">
                Build services on the Digital Integration Sandbox.
              </h1>
            </div>
            <div className="border-l-2 border-signal pl-6">
              <p className="text-lg leading-relaxed text-muted">
                A minimal, secure foundation for creating any DIS-connected
                application with Next.js.
              </p>
              <div className="mt-6 flex flex-wrap gap-2 font-mono text-xs">
                <span className="border border-ink/15 px-3 py-1.5">Next.js</span>
                <span className="border border-ink/15 px-3 py-1.5">
                  TypeScript
                </span>
                <span className="border border-ink/15 px-3 py-1.5">
                  Tailwind CSS
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="px-6 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-live">
                  Secure by default
                </p>
                <h2 className="mt-3 font-display text-3xl sm:text-4xl">
                  Browser → BFF → DIS gateway
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-muted">
                Keep DIS credentials in server-only environment variables. Your
                browser talks only to Route Handlers you control.
              </p>
            </div>

            <ol className="mt-10 grid border-l border-t border-ink/10 sm:grid-cols-3">
              {layers.map((layer) => (
                <li
                  key={layer.number}
                  className="border-b border-r border-ink/10 p-6 sm:p-8"
                >
                  <p className="font-mono text-xs text-signal">{layer.number}</p>
                  <h3 className="mt-8 text-lg font-semibold">{layer.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {layer.description}
                  </p>
                  <code className="mt-6 block font-mono text-xs text-live">
                    {layer.path}
                  </code>
                </li>
              ))}
            </ol>

            <div className="mt-12 flex flex-col gap-5 border border-ink/10 bg-white p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div>
                <p className="font-semibold">Ready to connect an API?</p>
                <p className="mt-1 text-sm text-muted">
                  Start with the repository README and the OpenAPI folder.
                </p>
              </div>
              <code className="w-fit bg-ink px-4 py-2.5 font-mono text-xs text-white">
                cp .env.example .env.local
              </code>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-ink/10 px-6 py-6">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <span>Digital Integration Sandbox starter</span>
          <span className="font-mono">Credentials stay server-side</span>
        </div>
      </footer>
    </div>
  );
}
