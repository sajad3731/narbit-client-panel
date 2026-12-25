"use client";

/**
 * DrawerOrModal
 * - Mobile (< sm): renders as Drawer (bottom sheet)
 * - Desktop (sm+): renders as Dialog (modal)
 */

import React, { useState, useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  cn,
} from "@narbit/uikit";

const SM_BREAKPOINT = 640;

interface DrawerOrModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: React.ReactNode;
  /** Content shared by both drawer and modal */
  children: React.ReactNode;
  /** Optional class for drawer content wrapper */
  drawerContentClassName?: string;
  /** Optional class for dialog content */
  dialogContentClassName?: string;
  /** When false, overlay click, escape, and swipe cannot close the surface */
  dismissible?: boolean;
  /** Show the dialog close button (desktop). Defaults to match `dismissible` */
  showCloseButton?: boolean;
}

// TODO: Check Animation On Open
export function DrawerOrModal({
  open,
  onOpenChange,
  title,
  children,
  drawerContentClassName,
  dialogContentClassName,
  dismissible = true,
  showCloseButton,
}: DrawerOrModalProps) {
  const [isMobile, setIsMobile] = useState(false);
  const canDismiss = dismissible;
  const showDialogClose = showCloseButton ?? canDismiss;

  const handleOpenChange = (next: boolean) => {
    if (!canDismiss && !next) return;
    onOpenChange(next);
  };

  useEffect(() => {
    const check = () =>
      setIsMobile(
        typeof window !== "undefined" && window.innerWidth < SM_BREAKPOINT
      );
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isMobile) {
    return (
      <Drawer
        open={open}
        onOpenChange={handleOpenChange}
        dismissible={canDismiss}
      >
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className={title ? undefined : "sr-only"}>
            <DrawerTitle className={title ? "text-right" : undefined}>
              {title ?? "Dialog"}
            </DrawerTitle>
          </DrawerHeader>
          <div
            className={cn(
              "flex-1 overflow-y-auto px-4 pb-4",
              drawerContentClassName
            )}
          >
            {children}
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn(
          "max-w-lg bg-background",
          !showDialogClose && "[&>button]:hidden",
          dialogContentClassName
        )}
        onInteractOutside={
          canDismiss ? undefined : (event) => event.preventDefault()
        }
        onEscapeKeyDown={
          canDismiss ? undefined : (event) => event.preventDefault()
        }
      >
        <DialogHeader className={title ? undefined : "sr-only"}>
          <DialogTitle className={title ? "text-right" : undefined}>
            {title ?? "Dialog"}
          </DialogTitle>
        </DialogHeader>
        {children}
      </DialogContent>
    </Dialog>
  );
}
