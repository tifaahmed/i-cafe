import { BadgePercent, Bug, ChevronLeft, CircleHelp, Code, File, Heading, History, KeyRound, Layers, LayoutGrid, Mail, Menu, Package, Phone, Receipt, RefreshCw, Shield, ShoppingBag, Signpost, Tags, Trash2, Truck, Type, User, Users, type LucideIcon } from "lucide-react";

const map: Record<string, LucideIcon> = { home: LayoutGrid, layers: Layers, bag: ShoppingBag, shield: Shield, type: Type, heading: Heading, menu: Menu, help: CircleHelp, grid: LayoutGrid, truck: Truck, file: File, redirect: Signpost, phone: Phone, code: Code, mail: Mail, package: Package, tags: Tags, percent: BadgePercent, receipt: Receipt, sync: RefreshCw, key: KeyRound, users: Users, trash: Trash2, history: History, bug: Bug, user: User };

export default function AdminIcon({ name, color, size = 16 }: { name: string; color?: string; size?: number }) {
  const I = map[name] ?? ChevronLeft;
  return <I aria-hidden size={size} style={{ color, flex: "none" }} />;
}
