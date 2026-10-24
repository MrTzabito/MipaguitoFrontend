import {
  ArrowLeft, Ban, Bell, Calendar, ChartColumn, Check, ChevronDown, ChevronLeft, ChevronRight, Clock, Copy, CreditCard,
  Download, Ellipsis, Eye, EyeOff, Funnel, History, House, KeyRound, Layers, LayoutDashboard, Lock, LogOut, Mail, Menu,
  Moon, Pencil, Phone, Plus, Power, Receipt, RefreshCw, Search, Shield, SlidersHorizontal, Smartphone, Store, Sun,
  TrendingUp, TriangleAlert, User, Users, Wallet, WifiOff, X, type LucideIcon,
} from "lucide-react";
import { cn } from "../lib/cn";

/** Catálogo cerrado de íconos del Design System (Lucide, trazo 2). */
const ICONOS = {
  home: House, search: Search, user: User, copy: Copy, bell: Bell, check: Check, x: X, clock: Clock, users: Users,
  dashboard: LayoutDashboard, card: CreditCard, layers: Layers, chart: ChartColumn, shield: Shield, sliders: SlidersHorizontal,
  refresh: RefreshCw, "chevron-right": ChevronRight, "chevron-left": ChevronLeft, "chevron-down": ChevronDown,
  "arrow-left": ArrowLeft, "wifi-off": WifiOff, alert: TriangleAlert, plus: Plus, logout: LogOut, filter: Funnel,
  more: Ellipsis, menu: Menu, pencil: Pencil, calendar: Calendar, lock: Lock, store: Store, receipt: Receipt, sun: Sun,
  moon: Moon, eye: Eye, "eye-off": EyeOff, mail: Mail, phone: Phone, "trending-up": TrendingUp, wallet: Wallet,
  key: KeyRound, smartphone: Smartphone, history: History, ban: Ban, power: Power, download: Download,
} satisfies Record<string, LucideIcon>;

export type NombreIcono = keyof typeof ICONOS;

export function Icono({ name, size = 20, className }: { name: NombreIcono; size?: number; className?: string }) {
  const Componente = ICONOS[name];
  return <Componente size={size} strokeWidth={2} aria-hidden="true" className={cn("shrink-0", className)} />;
}
