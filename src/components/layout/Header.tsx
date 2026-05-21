"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface HeaderProps {
  title: string;
  showBack?: boolean;
  action?: React.ReactNode;
}

export function Header({ title, showBack, action }: HeaderProps) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 flex items-center h-12 px-4 bg-white border-b border-zinc-200 safe-top">
      {showBack ? (
        <button
          onClick={() => router.back()}
          className="flex items-center justify-center -ml-2 mr-2 touch-target text-zinc-600"
        >
          <ArrowLeft size={20} />
        </button>
      ) : (
        <div className="w-2" />
      )}
      <h1 className="flex-1 text-base font-semibold text-zinc-900 truncate">
        {title}
      </h1>
      {action && <div className="flex items-center">{action}</div>}
    </header>
  );
}
