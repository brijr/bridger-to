"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CursorArrow } from "@/components/site/cursor-arrow";

export function WorkWithMeCta() {
  const pathname = usePathname();

  // Hide on the work-with-me page itself
  if (pathname === "/work-with-me") {
    return null;
  }

  return (
    <Link
      href="/work-with-me"
      className="group fixed bottom-6 left-6 sm:left-1/2 sm:-translate-x-1/2 z-50 flex items-center gap-1.5 bg-primary text-primary-foreground px-4 min-h-11 rounded-full text-sm font-medium shadow-lg hover:bg-primary/90 transition-[background-color,scale] duration-200 ease-out active:scale-[0.97]"
    >
      Work with me
      <CursorArrow variant="up-right" strokeWidth={2} size={16} />
    </Link>
  );
}
