import { DrawerOrModal } from "@/components/drawer-or-modal";
import { FeatureGate, FeatureBadge } from "@/components/features";
import { useProfileUser } from "@/components/profile";
import { useFeature, type FeatureKey } from "@/lib/features";
import {
  type GetUserOutputDTOV1,
  useContentGetSiteContent,
} from "@narbit/data";
import { cn } from "@narbit/uikit";
import {
  ChevronLeftIcon,
  MailIcon,
  MessagesSquareIcon,
  PhoneCallIcon,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

const stripHtml = (value?: string) =>
  value ? value.replace(/<[^>]*>/g, "").trim() : "";

const GOFTINO_ID = "demo";

declare global {
  interface Window {
    Goftino?: {
      open: () => void;
      close: () => void;
      toggle: () => void;
      setWidget: (options: { hasIcon?: boolean }) => void;
      setUser: ({
        metadata,
        phone,
        name,
        tags,
        forceUpdate,
      }: {
        metadata?: { key: string; value: string }[];
        phone?: string;
        name?: string;
        /** Comma-separated list, e.g. "tag1,tag2" */
        tags?: string;
        forceUpdate?: boolean;
      }) => void;
    };
  }
}

let goftinoLoadStarted = false;
let pagehideBound = false;

/**
 * Load Goftino only once, on demand. Never on critical path / first paint.
 * Closing on `pagehide` helps restore bfcache (open WebSockets block it).
 */
const loadGoftino = () => {
  // Portfolio demo: no live chat.
  if (process.env.NEXT_PUBLIC_DEMO_MODE === "true") return;
  if (typeof window === "undefined") return;
  if (document.getElementById("goftino-widget") || goftinoLoadStarted) return;
  goftinoLoadStarted = true;

  // Radix dialogs/drawers lock the <body> with `pointer-events: none`, which the
  // Goftino iframe inherits — making the chat click-through. Force it back on.
  if (!document.getElementById("goftino-pointer-events")) {
    const style = document.createElement("style");
    style.id = "goftino-pointer-events";
    style.textContent =
      "#goftino_w, #goftino_image_fullscreen { pointer-events: auto !important; }";
    document.head.appendChild(style);
  }

  const handleReady = () => {
    window.Goftino?.setWidget({ hasIcon: false });
  };
  window.addEventListener("goftino_ready", handleReady);

  if (!pagehideBound) {
    pagehideBound = true;
    window.addEventListener("pagehide", () => {
      try {
        window.Goftino?.close();
      } catch {
        // ignore — widget may not be ready
      }
    });
  }

  const i = GOFTINO_ID;
  const s = "https://www.goftino.com/widget/" + i;
  const l = localStorage.getItem("goftino_" + i);
  const g = document.createElement("script");
  g.id = "goftino-widget";
  g.type = "text/javascript";
  g.async = true;
  g.src = l ? s + "?o=" + l : s;
  document.getElementsByTagName("head")[0].appendChild(g);
};

const ADMIN_USER_URL = "https://narbit-admin-demo.sajad-mahdian.workers.dev/users/";

const setUserOnGoftino = (apiUser?: GetUserOutputDTOV1) => {
  window.Goftino?.setUser({
    forceUpdate: true,
    metadata: apiUser?.national_code
      ? [
          {
            key: "national_code",
            value: apiUser?.national_code,
          },
        ]
      : [],
    tags: apiUser?.user_uuid ? ADMIN_USER_URL + apiUser.user_uuid : undefined,
    name: `${apiUser?.first_name} ${apiUser?.last_name}`,
    phone: apiUser?.phone_number,
  });
};

/** Ensures widget script is loaded, then opens the chat. */
export const openGoftino = () => {
  loadGoftino();
  if (window.Goftino) {
    window.Goftino.open();
    return;
  }
  window.addEventListener("goftino_ready", () => window.Goftino?.open(), {
    once: true,
  });
};

export const SupportModal = () => {
  const searchParams = useSearchParams();
  const isSupport = searchParams.get("support") === "true";
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const { apiUser } = useProfileUser();
  const { state: supportFeature } = useFeature("SUPPORT");

  const { data: phoneContent } = useContentGetSiteContent("phonenumber");
  const { data: emailContent } = useContentGetSiteContent("email");

  const phoneNumber = stripHtml(phoneContent?.data?.body_html) || "-";
  const email = stripHtml(emailContent?.data?.body_html) || "-";

  // Sync user metadata only after the widget exists (post-interaction load).
  useEffect(() => {
    if (!apiUser?.phone_number || !window.Goftino) return;
    setUserOnGoftino(apiUser);
  }, [apiUser, open]);

  const supportOptions: Array<{
    title: string;
    description: string;
    icon: ReactNode;
    onClick: () => void;
    feature: FeatureKey;
  }> = [
    {
      title: "چت آنلاین",
      description: "گفتگوی آنلاین با پشتیبانی",
      icon: (
        <MessagesSquareIcon className="size-6 stroke-1 text-muted-foreground" />
      ),
      onClick: () => {
        onOpenChange(false);
        openGoftino();
        if (apiUser?.phone_number) {
          window.addEventListener(
            "goftino_ready",
            () => setUserOnGoftino(apiUser),
            { once: true }
          );
          if (window.Goftino) setUserOnGoftino(apiUser);
        }
      },
      feature: "SUPPORT_CHAT",
    },
    {
      title: phoneNumber,
      description: "تماس تلفنی روزهای کاری از 8 تا 18",
      icon: <PhoneCallIcon className="size-6 stroke-1 text-muted-foreground" />,
      onClick: () => {
        onOpenChange(false);
        window.open(`tel:${phoneNumber.replace(/\s+/g, "")}`, "_blank");
      },
      feature: "SUPPORT_CALL",
    },
    {
      title: "ایمیل",
      description: email,
      icon: <MailIcon className="size-6 stroke-1 text-muted-foreground" />,
      onClick: () => {
        onOpenChange(false);
        window.open(`mailto:${email}`, "_blank");
      },
      feature: "SUPPORT_EMAIL",
    },
  ];

  const onOpenChange = (nextOpen: boolean) => {
    const path = window.location.pathname;
    const params = new URLSearchParams(window.location.search);
    const hasSupport = params.get("support") === "true";

    if (nextOpen) {
      if (!hasSupport) {
        params.set("support", "true");
        const query = params.toString();
        router.push(`${path}?${query}`, { scroll: false });
      }
    } else if (hasSupport) {
      params.delete("support");
      const query = params.toString();
      router.push(query ? `${path}?${query}` : path, { scroll: false });
    }
    setOpen(nextOpen);
  };

  useEffect(() => {
    if (isSupport) {
      onOpenChange(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sync URL → modal only
  }, [isSupport]);

  if (supportFeature.displayType === "HIDDEN") {
    return null;
  }

  return (
    <DrawerOrModal
      open={open}
      onOpenChange={onOpenChange}
      title="تماس با پشتیبانی"
      dialogContentClassName="max-w-md"
    >
      <div className="">
        <div className="mt-6 flex flex-col gap-2">
          {supportOptions.map((option) => (
            <FeatureGate key={option.title} feature={option.feature}>
              {({ displayType, badge }) => {
                const disabled = displayType === "DISABLED";
                return (
                  <div
                    onClick={disabled ? undefined : option.onClick}
                    aria-disabled={disabled || undefined}
                    className={cn(
                      "flex cursor-pointer items-center gap-4 rounded-xl bg-muted p-4",
                      disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    {option.icon}
                    <div className="flex flex-col">
                      <div className="flex items-center">
                        <p
                          dir="ltr"
                          className="text-right text-sm font-bold text-foreground"
                        >
                          {option.title}
                        </p>
                        {disabled && badge ? (
                          <FeatureBadge badge={badge} />
                        ) : null}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                    <ChevronLeftIcon className="mr-auto size-6 stroke-1 text-muted-foreground" />
                  </div>
                );
              }}
            </FeatureGate>
          ))}
        </div>
      </div>
    </DrawerOrModal>
  );
};
