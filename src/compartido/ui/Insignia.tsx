import { cva, type VariantProps } from "class-variance-authority";
import type React from "react";
import { cn } from "../lib/cn";

const variantesInsignia = cva("inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-semibold leading-5 whitespace-nowrap", {
  variants: {
    tone: {
      ok: "text-success bg-success-bg",
      wait: "text-warning bg-warning-bg",
      no: "text-danger bg-danger-bg",
      off: "text-ink-2 bg-line",
      brand: "text-brand-ink bg-brand",
    },
    dot: { true: "before:content-[''] before:size-2 before:rounded-full before:bg-current" },
  },
  defaultVariants: { tone: "off", dot: true },
});

type PropsInsignia = VariantProps<typeof variantesInsignia> & { className?: string; children: React.ReactNode };

export function Insignia({ tone, dot, className, children }: PropsInsignia) {
  return <span className={cn(variantesInsignia({ tone, dot }), className)}>{children}</span>;
}
