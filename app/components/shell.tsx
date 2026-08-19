"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const links = [
    { href: "/", label: "Registry" },
    { href: "/register", label: "New registration" },
  ];

  return (
    <div className="min-h-full bg-[#f5f3ed] text-[#142b35]">
      <header className="border-b border-[#dcded7] bg-[#fffefa]">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#142b35] font-display text-lg text-white">
              B
            </span>
            <span>
              <strong className="block text-sm tracking-wide">
                Digital Birth Register
              </strong>
              <span className="text-xs text-[#718084]">
                DIS sandbox · RGD + bank fee
              </span>
            </span>
          </Link>
          <nav className="flex gap-2 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 ${
                  pathname === link.href
                    ? "bg-[#142b35] text-white"
                    : "text-[#24444e] hover:bg-[#f5f3ed]"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

export function SourceBadge({ source }: { source?: string }) {
  if (!source) return null;
  return (
    <span className="rounded-full bg-[#e4b64d]/20 px-2 py-0.5 text-xs font-medium text-[#24444e]">
      {source === "live" ? "DIS gateway" : "Seed / mock"}
    </span>
  );
}

export function StatusPill({ value }: { value: string }) {
  const good =
    value.includes("REGISTERED") ||
    value === "COMPLETED" ||
    value === "ACTIVE" ||
    value === "SUCCESS";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
        good ? "bg-[#53b69a]/15 text-[#0f7a6b]" : "bg-[#ed694a]/12 text-[#c4452e]"
      }`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}
