"use client";

import * as React from "react";
import useEmblaCarousel from "embla-carousel-react";

import { useIsMobile } from "../../hooks/use-mobile";
import { cn } from "../../lib/utils";
import { Button } from "./button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./dialog";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "./drawer";

type QuickGuideThemedImage = {
  light: string;
  dark: string;
  alt?: string;
};

export interface QuickGuideStep {
  title: React.ReactNode;
  description: React.ReactNode;
  image: QuickGuideThemedImage | React.ReactNode;
}

export interface QuickGuideProps {
  /** Persists dismissal to localStorage and auto-opens on first visit. */
  storageKey?: string;
  /** Controlled open state. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  headerTitle?: React.ReactNode;
  steps: QuickGuideStep[];
  labels?: {
    skip?: string;
    next?: string;
    prev?: string;
    finish?: string;
  };
  /** Fired when finishing the last step. */
  onComplete?: () => void;
  /** Fired when clicking the skip button. */
  onSkip?: () => void;
  /** Fired on backdrop click, Esc key or the close button. */
  onDismiss?: () => void;
  onStepChange?: (stepIndex: number) => void;
}

const DEFAULT_LABELS = {
  skip: "رد کردن",
  next: "بعدی",
  prev: "قبلی",
  finish: "متوجه شدم",
};

function isThemedImage(
  image: QuickGuideStep["image"]
): image is QuickGuideThemedImage {
  return (
    typeof image === "object" &&
    image !== null &&
    !React.isValidElement(image) &&
    "light" in image &&
    "dark" in image
  );
}

// In-memory fallback keeps the guide closed when localStorage rejects the write.
const seenInMemory = new Set<string>();
const seenListeners = new Set<() => void>();

function subscribeSeen(onChange: () => void) {
  seenListeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    seenListeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function hasSeenGuide(storageKey: string) {
  if (seenInMemory.has(storageKey)) return true;
  try {
    return window.localStorage.getItem(storageKey) !== null;
  } catch {
    return true;
  }
}

function markGuideSeen(storageKey: string) {
  seenInMemory.add(storageKey);
  try {
    window.localStorage.setItem(storageKey, "true");
  } catch {
    // storage unavailable (private mode / quota) — the in-memory flag covers this session
  }
  seenListeners.forEach((listener) => listener());
}

function QuickGuideImage({ image }: { image: QuickGuideStep["image"] }) {
  return (
    <div className="rounded-2xl flex h-[180px] w-full items-center justify-center overflow-hidden bg-muted">
      {isThemedImage(image) ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element -- uikit is framework-agnostic, no next/image */}
          <img
            src={image.light}
            alt={image.alt || ""}
            className="h-full w-full object-cover dark:hidden"
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- uikit is framework-agnostic, no next/image */}
          <img
            src={image.dark}
            alt={image.alt || ""}
            className="hidden h-full w-full object-cover dark:block"
          />
        </>
      ) : (
        image
      )}
    </div>
  );
}

interface QuickGuideBodyProps {
  steps: QuickGuideStep[];
  labels: typeof DEFAULT_LABELS;
  isMobile: boolean;
  onSkip: () => void;
  onComplete: () => void;
  onStepChange?: (stepIndex: number) => void;
}

// Mounts together with the dialog/drawer content, so the carousel starts at step 0 on every open.
function QuickGuideBody({
  steps,
  labels,
  isMobile,
  onSkip,
  onComplete,
  onStepChange,
}: QuickGuideBodyProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    direction: "rtl",
    loop: false,
    watchDrag: isMobile,
  });
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  React.useEffect(() => {
    if (!emblaApi) return;
    const handleSelect = () => {
      const index = emblaApi.selectedScrollSnap();
      setSelectedIndex(index);
      onStepChange?.(index);
    };
    emblaApi.on("select", handleSelect).on("reInit", handleSelect);
    return () => {
      emblaApi.off("select", handleSelect).off("reInit", handleSelect);
    };
  }, [emblaApi, onStepChange]);

  React.useEffect(() => {
    if (isMobile || !emblaApi) return;
    // RTL: ArrowRight goes back, ArrowLeft goes forward.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") emblaApi.scrollPrev();
      else if (event.key === "ArrowLeft") emblaApi.scrollNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobile, emblaApi]);

  const isFirst = selectedIndex === 0;
  const isLast = selectedIndex === steps.length - 1;
  const buttonSize = isMobile ? "lg" : "default";

  const handlePrev = () => emblaApi?.scrollPrev();
  const handleNext = () => emblaApi?.scrollNext();

  return (
    <div className="gap-6 flex flex-col">
      {/* The stepper sits between the image and the text, but outside the sliding track so it stays put. */}
      <div className="relative">
        <div ref={emblaRef} className="overflow-hidden" data-vaul-no-drag>
          {/* Gap between slides lives outside the viewport (-ms-6 / ps-6), so content keeps its full width. */}
          <div className="-ms-6 flex">
            {steps.map((step, index) => (
              <div key={index} className="ps-6 min-w-0 flex-[0_0_100%]">
                <QuickGuideImage image={step.image} />
                {/* 24px gap + 6px stepper + 24px gap */}
                <div className="space-y-2 mt-[54px] text-start">
                  <div className="text-xl font-bold leading-7 tracking-[-0.6px] text-foreground">
                    {step.title}
                  </div>
                  <div className="text-sm font-medium leading-5 text-muted-foreground">
                    {step.description}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 180px image + 24px gap */}
        <div className="gap-1.5 inset-x-0 absolute top-[204px] flex items-center justify-center">
          {steps.map((_, index) => {
            const isActive = index === selectedIndex;
            return (
              <button
                key={index}
                type="button"
                aria-label={String(index + 1)}
                aria-current={isActive ? "step" : undefined}
                onClick={() => emblaApi?.scrollTo(index)}
                className={cn(
                  "rounded-full transition-all duration-300",
                  isActive
                    ? "w-5 h-1.5 bg-foreground"
                    : "size-1.5 cursor-pointer bg-input hover:bg-muted-foreground/60"
                )}
              />
            );
          })}
        </div>
      </div>

      <div className="gap-3 flex w-full">
        <Button
          type="button"
          size={buttonSize}
          className="flex-1"
          onClick={isLast ? onComplete : handleNext}
        >
          {isLast ? labels.finish : labels.next}
        </Button>
        <Button
          type="button"
          variant={isFirst ? "ghost" : "secondary"}
          size={buttonSize}
          className="flex-1"
          onClick={isFirst ? onSkip : handlePrev}
        >
          {isFirst ? labels.skip : labels.prev}
        </Button>
      </div>
    </div>
  );
}

function QuickGuide({
  storageKey,
  open,
  onOpenChange,
  headerTitle,
  steps,
  labels,
  onComplete,
  onSkip,
  onDismiss,
  onStepChange,
}: QuickGuideProps) {
  const isMobile = useIsMobile();
  const isControlled = open !== undefined;
  // Server snapshot is "seen", so nothing renders until the client has read localStorage.
  const seen = React.useSyncExternalStore(
    subscribeSeen,
    () => (storageKey ? hasSeenGuide(storageKey) : true),
    () => true
  );
  const isOpen = isControlled ? open : !seen;

  if (steps.length === 0) return null;

  const resolvedLabels = { ...DEFAULT_LABELS, ...labels };

  const close = () => {
    if (storageKey) markGuideSeen(storageKey);
    onOpenChange?.(false);
  };

  const handleComplete = () => {
    onComplete?.();
    close();
  };

  const handleSkip = () => {
    onSkip?.();
    close();
  };

  // Radix / vaul only report `false` for backdrop click, Esc, the close button or a drag-down.
  const handleOpenChange = (next: boolean) => {
    if (next) {
      onOpenChange?.(true);
      return;
    }
    onDismiss?.();
    close();
  };

  const body = (
    <QuickGuideBody
      steps={steps}
      labels={resolvedLabels}
      isMobile={isMobile}
      onSkip={handleSkip}
      onComplete={handleComplete}
      onStepChange={onStepChange}
    />
  );
  const title = headerTitle ?? steps[0].title;

  if (isMobile) {
    return (
      <Drawer open={isOpen} onOpenChange={handleOpenChange}>
        <DrawerContent
          dir="rtl"
          aria-describedby={undefined}
          className="px-6 pb-8 pt-0 border-0"
        >
          <DrawerHeader
            className={cn(
              headerTitle ? "p-0 pb-6 sm:text-center text-center" : "sr-only"
            )}
          >
            <DrawerTitle className="text-xl font-bold leading-7 tracking-[-0.6px]">
              {title}
            </DrawerTitle>
          </DrawerHeader>
          {body}
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent
        dir="rtl"
        aria-describedby={undefined}
        className="sm:max-w-[372px] gap-6 rounded-3xl p-6 max-w-[372px] border-0"
      >
        <DialogHeader
          className={cn(headerTitle ? "pe-6 text-start" : "sr-only")}
        >
          <DialogTitle className="text-xl font-bold leading-7 tracking-[-0.6px]">
            {title}
          </DialogTitle>
        </DialogHeader>
        {body}
      </DialogContent>
    </Dialog>
  );
}

export { QuickGuide };
