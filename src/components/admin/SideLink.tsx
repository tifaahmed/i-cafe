"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SideLink({ href, children, badge }: { href: string; children: React.ReactNode; badge?: number }) {
  const path = usePathname();
  const on = href === "/ibusinessc" ? path === href : path === href || path.startsWith(href + "/");
  return (
    <Link href={href} aria-current={on ? "page" : undefined} prefetch={false}>
      <span>{children}</span>
      {badge ? <span className="badge">{badge}</span> : null}
    </Link>
  );
}
