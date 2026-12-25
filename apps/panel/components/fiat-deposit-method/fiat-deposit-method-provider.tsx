"use client";

import React, {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiatDepositMethodModal } from "./fiat-deposit-method-modal";
import { isFiatDepositSelectorRoute } from "./constants";

interface FiatDepositMethodModalContextValue {
  open: () => void;
  close: () => void;
  isOpen: boolean;
}

const FiatDepositMethodModalContext =
  createContext<FiatDepositMethodModalContextValue | null>(null);

/**
 * Syncs the modal with the URL.
 *
 * The `usePathname()` read lives here, in a leaf, rather than in the provider.
 * Under Cache Components a URL read has to sit below a `<Suspense>` boundary —
 * and suspending the *provider* would mean suspending the entire app tree it
 * wraps, which is why this is split out. The provider itself renders no URL
 * data and stays outside the boundary.
 */
function FiatDepositRouteSync({
  onRouteMatch,
  setDismissHandler,
}: {
  onRouteMatch: () => void;
  setDismissHandler: (handler: (() => void) | null) => void;
}) {
  const router = useRouter();
  const pathname = usePathname() ?? "";
  const onSelectorRoute = isFiatDepositSelectorRoute(pathname);

  // Closing the modal on a selector route means "go back to the wallet".
  useLayoutEffect(() => {
    setDismissHandler(onSelectorRoute ? () => router.replace("/wallet") : null);
  }, [setDismissHandler, onSelectorRoute, router]);

  useEffect(() => {
    if (onSelectorRoute) {
      onRouteMatch();
    }
  }, [onSelectorRoute, onRouteMatch]);

  return null;
}

export function FiatDepositMethodProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const dismissRef = useRef<(() => void) | null>(null);

  const setDismissHandler = useCallback((handler: (() => void) | null) => {
    dismissRef.current = handler;
  }, []);

  const openModal = useCallback(() => {
    setOpen(true);
  }, []);

  const closeModal = useCallback(() => {
    setOpen(false);
  }, []);

  const handleOpenChange = useCallback((next: boolean) => {
    setOpen(next);
    if (!next) {
      dismissRef.current?.();
    }
  }, []);

  const value = useMemo(
    () => ({
      open: openModal,
      close: closeModal,
      isOpen: open,
    }),
    [open, openModal, closeModal]
  );

  return (
    <FiatDepositMethodModalContext.Provider value={value}>
      <Suspense fallback={null}>
        <FiatDepositRouteSync
          onRouteMatch={openModal}
          setDismissHandler={setDismissHandler}
        />
      </Suspense>
      {children}
      <FiatDepositMethodModal open={open} onOpenChange={handleOpenChange} />
    </FiatDepositMethodModalContext.Provider>
  );
}

export function useFiatDepositMethodModal(): FiatDepositMethodModalContextValue {
  const context = useContext(FiatDepositMethodModalContext);
  if (!context) {
    throw new Error(
      "useFiatDepositMethodModal must be used within FiatDepositMethodProvider"
    );
  }
  return context;
}
