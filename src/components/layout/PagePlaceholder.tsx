import type { LucideIcon } from "lucide-react";

interface PagePlaceholderProps {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
}

export function PagePlaceholder({
  icon: Icon,
  eyebrow,
  title,
  description,
}: PagePlaceholderProps) {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-12">
      <div className="flex max-w-sm flex-col items-center text-center">
        <span className="mb-6 flex size-14 items-center justify-center rounded-full bg-rose-50 text-rose-500 ring-1 ring-rose-100">
          <Icon aria-hidden className="size-6" strokeWidth={1.75} />
        </span>
        <p className="text-xs font-medium uppercase tracking-[0.18em] text-rose-500">
          {eyebrow}
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900 md:text-3xl">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-500 md:text-base">
          {description}
        </p>
      </div>
    </section>
  );
}