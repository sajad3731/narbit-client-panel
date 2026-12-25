/**
 * Dashboard Layout
 * Server wrapper reads session cookies so AuthGuard can paint children early.
 */

import React, { Suspense } from "react";
import { getServerAuthSession } from "@/lib/auth/server-session";
import { DashboardLayoutClient } from "./dashboard-layout-client";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

/**
 * Reads the mirrored session cookies.
 *
 * Split out so the `cookies()` call sits below the Suspense boundary. Under
 * Cache Components any runtime read in the layout body would sit above every
 * boundary in the dashboard and stop the whole subtree from producing a static
 * shell — every navigation would wait on the server before painting anything.
 *
 * The read itself is only used to pick AuthGuard's fallback, so streaming it
 * costs nothing: the client renders the same `initialAuthenticated={false}`
 * shell it would have shown while auth initialised anyway.
 */
async function DashboardSessionBoundary({ children }: DashboardLayoutProps) {
  const session = await getServerAuthSession();

  return (
    <DashboardLayoutClient initialAuthenticated={Boolean(session)}>
      {children}
    </DashboardLayoutClient>
  );
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <Suspense
      fallback={
        <DashboardLayoutClient initialAuthenticated={false}>
          {children}
        </DashboardLayoutClient>
      }
    >
      <DashboardSessionBoundary>{children}</DashboardSessionBoundary>
    </Suspense>
  );
}
