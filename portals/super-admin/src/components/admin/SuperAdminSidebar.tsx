"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// SUPER_ADMIN's full panel, split into its own route tree from ADMIN's
// scoped one (see AdminSidebar.tsx and docs/admin.md) — no filtering
// needed here since every page under /super-admin/* is SUPER_ADMIN-only
// by construction, unlike the old shared /admin panel this replaced.
const NAV_SECTIONS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/users", label: "Users" },
  { href: "/investors", label: "Investors" },
  { href: "/riders", label: "Riders" },
  { href: "/businesses", label: "Businesses" },
  { href: "/vehicles", label: "Vehicles" },
  { href: "/fleets", label: "Fleets" },
  { href: "/trips", label: "Trips" },
  { href: "/payments", label: "Payments" },
  { href: "/kyc", label: "KYC" },
  { href: "/rbac", label: "Roles & Permissions" },
  { href: "/audit-logs", label: "Audit Logs" },
  { href: "/analytics", label: "Analytics" },
  { href: "/settings", label: "Settings" },
];

export function SuperAdminSidebar() {
  const pathname = usePathname();

  return (
    <nav className="w-56 shrink-0 py-6 pr-4">
      <p className="px-3 text-xs font-semibold uppercase tracking-wide text-brand-900/40">
        Super Admin
      </p>
      <ul className="mt-3 space-y-0.5">
        {NAV_SECTIONS.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={
                  active
                    ? "block rounded-lg bg-brand-100 px-3 py-2 text-sm font-medium text-brand-800"
                    : "block rounded-lg px-3 py-2 text-sm text-brand-900/70 hover:bg-brand-50"
                }
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
