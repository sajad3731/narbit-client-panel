"use client";

import { create } from "zustand";

const BALANCE_VISIBILITY_STORAGE_KEY = "narbit.panel.balance-visible";

interface BalanceVisibilityState {
  isBalanceVisible: boolean;
  setBalanceVisible: (isBalanceVisible: boolean) => void;
  toggleBalanceVisibility: () => void;
}

function persistBalanceVisibility(isBalanceVisible: boolean) {
  try {
    window.localStorage.setItem(
      BALANCE_VISIBILITY_STORAGE_KEY,
      String(isBalanceVisible)
    );
  } catch {
    // Keep the in-memory preference when storage is unavailable.
  }
}

export const useBalanceVisibility = create<BalanceVisibilityState>((set) => ({
  // Start masked so a persisted hidden balance cannot flash during hydration.
  isBalanceVisible: false,
  setBalanceVisible: (isBalanceVisible) => {
    persistBalanceVisibility(isBalanceVisible);
    set({ isBalanceVisible });
  },
  toggleBalanceVisibility: () => {
    set((state) => {
      const isBalanceVisible = !state.isBalanceVisible;
      persistBalanceVisibility(isBalanceVisible);
      return { isBalanceVisible };
    });
  },
}));

export function initializeBalanceVisibility(): () => void {
  let isBalanceVisible = true;

  try {
    const storedValue = window.localStorage.getItem(
      BALANCE_VISIBILITY_STORAGE_KEY
    );
    isBalanceVisible = storedValue === null || storedValue === "true";
  } catch {
    // Preserve the previous visible-by-default behavior without localStorage.
  }

  useBalanceVisibility.setState({ isBalanceVisible });

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== BALANCE_VISIBILITY_STORAGE_KEY) return;
    useBalanceVisibility.setState({
      isBalanceVisible: event.newValue === null || event.newValue === "true",
    });
  };

  window.addEventListener("storage", handleStorage);
  return () => window.removeEventListener("storage", handleStorage);
}
