"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { authEvents, SESSION_EXPIRED_EVENT } from "@/api/api";

const queryClient = new QueryClient();

// Drop all cached query data on session expiry — it's tied to the dead
// session (or, on a real logout, the previous user) and would otherwise leak
// stale data into whatever loads next. `.clear()` rather than
// `.invalidateQueries()`: invalidating would immediately refetch every active
// query against a session already known to be dead.
authEvents.addEventListener(SESSION_EXPIRED_EVENT, () => {
  queryClient.clear();
});

export const QueryProvider = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  // /cv-print is a bare page Puppeteer screenshots to PDF — it must render
  // nothing but the CV itself, so the devtools' floating toggle button (which
  // is always mounted, open or not) is skipped there.
  const isPrintRoute = pathname?.startsWith("/cv-print");

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {!isPrintRoute && (
        <ReactQueryDevtools initialIsOpen={false} position="bottom" />
      )}
    </QueryClientProvider>
  );
};
