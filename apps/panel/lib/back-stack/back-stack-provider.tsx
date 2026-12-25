"use client";

import React, {
  createContext,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import { isAuthRoute } from "@/lib/api/routes";
import { useAuthStore } from "@/lib/auth";

import {
  clearStack,
  normalizePath,
  previousEntry,
  pushPath,
  readStack,
  replacePath,
  updateTop,
  writeStack,
} from "./stack";

/** Current pathname plus query, as a stack entry records it. */
const currentHref = () => window.location.pathname + window.location.search;

export type BackGuard = () => boolean | Promise<boolean>;

type BackStackContextValue = {
  /** Run guards, then go to the page's target or the previous stack entry. */
  goBack: (fallback?: string) => Promise<void>;
  setTarget: (href: string | null) => () => void;
  registerGuard: (guard: BackGuard) => () => void;
};

export const BackStackContext = createContext<BackStackContextValue | null>(
  null
);

/**
 * `usePathname()` is URL data, and this provider wraps `{children}` for the whole
 * panel — reading the pathname here would suspend every route whose path isn't
 * known at prerender time (the `[uuid]` routes) and leave the shell empty.
 *
 * The pathname only drives post-mount stack updates and in-app Back, never the
 * context shape, so the read lives in this leaf behind `<Suspense>`, beside
 * `{children}` rather than around them.
 */
function BackStackPathSync({
  stackRef,
  navKindRef,
  pendingPathRef,
  prevPathRef,
  pathnameRef,
}: {
  stackRef: React.RefObject<string[]>;
  navKindRef: React.RefObject<{
    path: string;
    kind: "push" | "replace";
  } | null>;
  pendingPathRef: React.RefObject<string | null>;
  prevPathRef: React.RefObject<string | null>;
  pathnameRef: React.RefObject<string>;
}) {
  const pathname = usePathname() ?? "/";

  useEffect(() => {
    pathnameRef.current = pathname;
    const base = stackRef.current.length > 0 ? stackRef.current : readStack();
    const nav = navKindRef.current;
    stackRef.current =
      nav?.kind === "replace" &&
      nav.path === normalizePath(pathname) &&
      prevPathRef.current
        ? replacePath(base, prevPathRef.current, currentHref())
        : pushPath(base, currentHref());
    writeStack(stackRef.current);
    navKindRef.current = null;
    pendingPathRef.current = null;
    prevPathRef.current = pathname;
  }, [
    pathname,
    stackRef,
    navKindRef,
    pendingPathRef,
    prevPathRef,
    pathnameRef,
  ]);

  return null;
}

/**
 * Tracks visited pages for the in-app back button. Browser Back is left to the
 * browser; when it lands on a page already in the stack, the stack truncates
 * to it like any other revisit.
 */
export function BackStackProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();

  const stackRef = useRef<string[]>([]);
  const targetsRef = useRef<Array<{ href: string }>>([]);
  const guardsRef = useRef<BackGuard[]>([]);
  const navKindRef = useRef<{ path: string; kind: "push" | "replace" } | null>(
    null
  );
  const prevPathRef = useRef<string | null>(null);
  /** Where an in-flight goBack is heading, until the pathname catches up. */
  const pendingPathRef = useRef<string | null>(null);
  const pathnameRef = useRef("/");

  // Record whether the next pathname change is a push or a replace. Calls
  // without a URL are ignored; a query-only change (e.g. a tab kept in the URL)
  // updates the top entry in place, so Back returns to the same tab.
  useEffect(() => {
    const syncQuery = () => {
      stackRef.current = updateTop(stackRef.current, currentHref());
      writeStack(stackRef.current);
    };
    const { history } = window;
    const originalPush = history.pushState.bind(history);
    const originalReplace = history.replaceState.bind(history);
    const wrap =
      (original: History["pushState"], kind: "push" | "replace") =>
      (...args: Parameters<History["pushState"]>) => {
        const before = normalizePath(window.location.pathname);
        original(...args);
        const url = args[2];
        if (url == null) return;
        const path = normalizePath(new URL(url, window.location.href).pathname);
        if (path !== before) navKindRef.current = { path, kind };
        else syncQuery();
      };
    history.pushState = wrap(originalPush, "push");
    history.replaceState = wrap(originalReplace, "replace");
    window.addEventListener("popstate", syncQuery);
    return () => {
      history.pushState = originalPush;
      history.replaceState = originalReplace;
      window.removeEventListener("popstate", syncQuery);
    };
  }, []);

  // Login/logout starts a fresh stack so one user's trail never leaks to the next.
  // Auth restore on reload also flips false -> true, but outside auth routes.
  useEffect(() => {
    return useAuthStore.subscribe((state, prevState) => {
      if (state.isAuthenticated === prevState.isAuthenticated) return;
      if (state.isAuthenticated && !isAuthRoute(window.location.pathname)) {
        return;
      }
      clearStack();
      stackRef.current = pushPath([], currentHref());
      writeStack(stackRef.current);
    });
  }, []);

  const goBack = useCallback(
    async (fallback = "/") => {
      for (const guard of [...guardsRef.current].reverse()) {
        if ((await guard()) === false) return;
      }
      const target = targetsRef.current.at(-1);
      if (target !== undefined) {
        router.replace(target.href);
        return;
      }
      // A second Back before the first navigation commits must step from where
      // the first one is heading, not from the page still on screen.
      const current =
        pendingPathRef.current ?? normalizePath(pathnameRef.current);
      const destination = previousEntry(stackRef.current, current) ?? fallback;
      if (normalizePath(destination) === current) return;
      stackRef.current = replacePath(stackRef.current, current, destination);
      writeStack(stackRef.current);
      pendingPathRef.current = normalizePath(destination);
      router.replace(destination);
    },
    [router]
  );

  const setTarget = useCallback((href: string | null) => {
    if (!href) return () => {};
    const entry = { href };
    targetsRef.current.push(entry);
    return () => {
      const i = targetsRef.current.indexOf(entry);
      if (i !== -1) targetsRef.current.splice(i, 1);
    };
  }, []);

  const registerGuard = useCallback((guard: BackGuard) => {
    guardsRef.current.push(guard);
    return () => {
      const i = guardsRef.current.indexOf(guard);
      if (i !== -1) guardsRef.current.splice(i, 1);
    };
  }, []);

  const value = useMemo(
    () => ({ goBack, setTarget, registerGuard }),
    [goBack, setTarget, registerGuard]
  );

  return (
    <BackStackContext.Provider value={value}>
      <Suspense fallback={null}>
        <BackStackPathSync
          stackRef={stackRef}
          navKindRef={navKindRef}
          pendingPathRef={pendingPathRef}
          prevPathRef={prevPathRef}
          pathnameRef={pathnameRef}
        />
      </Suspense>
      {children}
    </BackStackContext.Provider>
  );
}
