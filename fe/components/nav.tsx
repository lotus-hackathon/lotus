"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Home" },
  { href: "/memories", label: "Memories" },
  { href: "/persona", label: "Persona" },
  { href: "/chat", label: "Chat" },
];

export function Nav() {
  const pathname = usePathname();

  return (
    <nav className="echoes-nav sticky top-0 z-50 border-b border-white/10">
      <div className="landing-shell flex h-16 items-center justify-between">
        <Link href="/" className="leading-none">
          <span className="block text-lg font-semibold tracking-tight text-foreground sm:text-xl lg:text-[1.35rem]">
            Echoes
          </span>
          <span className="mt-1 block text-xs text-muted sm:text-sm">
            Talk across time
          </span>
        </Link>

        <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1">
          {links.map((link) => {
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full px-4 py-2 text-sm transition-all ${
                  isActive
                    ? "bg-accent text-background shadow-[0_0_16px_rgba(167,139,250,0.18)]"
                    : "text-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}