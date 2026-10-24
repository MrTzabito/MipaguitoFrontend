import type React from "react";
import { cn } from "../lib/cn";

export function Tarjeta({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("bg-surface border border-line rounded-lg shadow-card", className)} {...props} />;
}
