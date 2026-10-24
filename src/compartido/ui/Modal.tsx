import React, { useEffect, useId, useRef } from "react";
import { cn } from "../lib/cn";
import { Boton } from "./Boton";
import { Icono } from "./Icono";

type PropsModal = {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  labelledBy?: string;
  role?: "dialog" | "alertdialog";
  side?: "center" | "left";
  className?: string;
};

export function Modal({ open, onClose, children, labelledBy, role = "dialog", side = "center", className }: PropsModal) {
  const ref = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const previo = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => {
      const el = ref.current?.querySelector<HTMLElement>("[data-autofocus]") ?? ref.current?.querySelector<HTMLElement>("button, input, select, textarea");
      el?.focus();
    }, 10);
    const alPresionar = (e: KeyboardEvent) => e.key === "Escape" && onCloseRef.current();
    document.addEventListener("keydown", alPresionar);
    return () => {
      clearTimeout(t);
      document.removeEventListener("keydown", alPresionar);
      previo?.focus?.();
    };
  }, [open]);

  if (!open) return null;
  return (
    <div
      className={cn("fixed inset-0 z-50 flex anim-fade", side === "center" ? "items-end sm:items-center justify-center p-0 sm:p-4" : "justify-start")}
      style={{ background: "var(--overlay)" }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={ref}
        role={role}
        aria-modal="true"
        aria-labelledby={labelledBy}
        className={cn(
          "bg-surface shadow-raised anim-pop overflow-y-auto",
          side === "center" && "w-full sm:max-w-[440px] rounded-t-xl sm:rounded-lg max-h-[92vh] pb-[env(safe-area-inset-bottom)]",
          side === "left" && "w-[86%] h-full",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

type PropsDialogoConfirmacion = {
  open: boolean;
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
  tone?: "danger" | "primary";
  cargando?: boolean;
};

export function DialogoConfirmacion({ open, title, text, confirmLabel, onConfirm, onClose, tone = "danger", cargando }: PropsDialogoConfirmacion) {
  const id = useId();
  return (
    <Modal open={open} onClose={onClose} labelledBy={id} role="alertdialog">
      <div className="p-6">
        <div className={cn("grid place-items-center size-12 rounded-full mb-4", tone === "danger" ? "bg-danger-bg text-danger" : "bg-surface-soft text-brand")}>
          <Icono name={tone === "danger" ? "alert" : "refresh"} size={24} />
        </div>
        <h2 id={id} className="font-display font-bold text-xl text-ink mb-1.5">{title}</h2>
        <p className="text-[15px] leading-relaxed text-muted">{text}</p>
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-6">
          <Boton variant="ghost" onClick={onClose} data-autofocus className="max-sm:w-full">Cancelar</Boton>
          <Boton variant={tone} className="max-sm:w-full" cargando={cargando} onClick={onConfirm}>{confirmLabel}</Boton>
        </div>
      </div>
    </Modal>
  );
}
