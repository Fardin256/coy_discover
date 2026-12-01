import Link from "next/link";
import { Sparkles } from "lucide-react";

export function BrandLogo() {
  return (
    <Link
      href="/"
      aria-label="Coy Discover home"
      className="inline-flex items-center gap-2.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
    >
      <span className="flex size-8 items-center justify-center rounded-xl bg-rose-500 text-white shadow-[0_4px_12px_rgba(244,63,94,0.35)]">
        <Sparkles aria-hidden className="size-4" strokeWidth={2.25} />
      </span>
      <span className="text-[17px] tracking-tight text-neutral-900">
        <span className="font-semibold">Coy</span>{" "}
        <span className="font-normal text-neutral-500">Discover</span>
      </span>
    </Link>
  );
}