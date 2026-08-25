"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth/auth-context";
import { hasRole } from "@/lib/auth/authorization";

interface NavItem {
  href: string;
  label: string;
  /** Omit to show for both SUPER_ADMIN and ADMIN. */
  superAdminOnly?: boolean;
}

// Every section SUPER_ADMIN has; superAdminOnly marks the ones ADMIN's
// scoped operational role doesn't reach (RBAC, Audit Logs, Settings —
// "modify system permissions" / "modify role definitions" / "access
// security secrets" are all explicitly out of ADMIN's scope, see
// docs/admin.md). Everything else here maps to a capability ADMIN was
// actually granted; the backend enforces the same boundary independently.
const NAV_SECTIONS: NavItem[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/investors", label: "Investors" },
  { href: "/admin/riders", label: "Riders" },
  { href: "/admin/businesses", label: "Businesses" },
  { href: "/admin/vehicles", label: "Vehicles" },
  { href: "/admin/fleets", label: "Fleets" },
  { href: "/admin/trips", label: "Trips" },
  { href: "/admin/payments", label: "Payments" },
  { href: "/admin/kyc", label: "KYC" },
  { href: "/admin/rbac", label: "Roles & Permissions", superAdminOnly: true },
  { href: "/admin/audit-logs", label: "Audit Logs", superAdminOnly: true },
  { href: "/admin/analytics", label: "Analytics" },
  { href: "/admin/settings", label: "Settings", superAdminOnly: true },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();
  const isSuperAdmin = hasRole(user, "SUPER_ADMIN");

  const sections = NAV_SECTIONS.filter((item) => isSuperAdmin || !item.superAdminOnly);

  return (
    <nav className="w-56 shrink-0 py-6 pr-4">
      <p className="px-3 text-xs font-semibold uppercase tracking-wide text-brand-900/40">
        {isSuperAdmin ? "Super Admin" : "Admin · Operations"}
      </p>
      <ul className="mt-3 space-y-0.5">
        {sections.map((item) => {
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
