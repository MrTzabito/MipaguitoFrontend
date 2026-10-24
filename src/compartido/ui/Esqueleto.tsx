import type React from "react";
import { cn } from "../lib/cn";

export function Esqueleto({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return <span aria-hidden="true" className={cn("skel block", className)} style={style} />;
}
