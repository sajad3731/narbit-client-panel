"use client";

import { createContext, useContext, useState, useCallback } from "react";

type HeaderVariant = "default" | "white" | string;

interface HeaderVariantContextValue {
  variant: HeaderVariant;
  setVariant: (v: HeaderVariant) => void;
}

const HeaderVariantContext = createContext<HeaderVariantContextValue>({
  variant: "default",
  setVariant: () => {},
});

export function HeaderVariantProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [variant, setVariantState] = useState<HeaderVariant>("default");

  const setVariant = useCallback((v: HeaderVariant) => {
    setVariantState(v);
  }, []);

  return (
    <HeaderVariantContext.Provider value={{ variant, setVariant }}>
      {children}
    </HeaderVariantContext.Provider>
  );
}

export function useHeaderVariant() {
  return useContext(HeaderVariantContext);
}
