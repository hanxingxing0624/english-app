"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, Mic, MessageCircle, FileText } from "lucide-react";
import { clsx } from "clsx";

const tabs = [
  { href: "/", label: "Home", icon: Home },
  { href: "/vocabulary", label: "Vocab", icon: BookOpen },
  { href: "/practice", label: "Practice", icon: Mic },
  { href: "/conversation", label: "Chat", icon: MessageCircle },
  { href: "/reading", label: "Read", icon: FileText },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around bg-white border-t border-zinc-200 safe-bottom h-14">
      {tabs.map((tab) => {
        const active =
          tab.href === "/"
            ? pathname === "/"
            : pathname.startsWith(tab.href);
        const Icon = tab.icon;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={clsx(
              "flex flex-col items-center justify-center gap-0.5 flex-1 h-full touch-target transition-colors",
              active
                ? "text-[var(--color-accent)]"
                : "text-[var(--color-text-muted)]"
            )}
          >
            <Icon size={20} strokeWidth={active ? 2.5 : 1.5} />
            <span className="text-[10px] font-medium leading-none">
              {tab.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
