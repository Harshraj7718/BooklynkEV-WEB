"use client";

import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

// Every /admin/* page is gated here, once: SUPER_ADMIN and ADMIN both
// pass this outer guard — ADMIN is a scoped internal-operations role,
// not excluded from /admin entirely (see docs/admin.md). Pages/sections
// SUPER_ADMIN-only within the panel (RBAC, Audit Logs, Settings, user
// create/activate/role-assign) add their own nested <ProtectedRoute
// roles={["SUPER_ADMIN"]}>. The backend enforces the real boundary on
// every /api/admin/* call regardless of what this component renders.
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">
        <ProtectedRoute roles={["SUPER_ADMIN", "ADMIN"]}>
          <div className="mx-auto flex max-w-6xl gap-8 px-6 py-8">
            <AdminSidebar />
            <div className="min-w-0 flex-1 pb-16">{children}</div>
          </div>
        </ProtectedRoute>
      </main>
      <Footer />
    </>
  );
}
