"use client";

import {
  ConsentBanner,
  ConsentDialog,
  ConsentRoot,
  hosted,
  local,
  useEffectivePermissions,
} from "@c15t/nextjs";
import { posthog } from "posthog-js";
import { useEffect } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function PostHogConsentSync() {
  const permissions = useEffectivePermissions();

  useEffect(() => {
    if (permissions.measurement) {
      posthog.opt_in_capturing();
    } else {
      posthog.opt_out_capturing();
    }
  }, [permissions.measurement]);

  return null;
}

export function ConsentManagerClient({
  backendURL,
  enabled,
  children,
}: {
  backendURL?: string;
  enabled: boolean;
  children: React.ReactNode;
}) {
  return (
    <ConsentRoot
      options={{
        mode:
          enabled && backendURL
            ? hosted({ backendURL })
            : local({ acknowledgeNoRecords: true }),
        enabled,
        consentCategories: ["necessary", "measurement"],
        components: {
          banner: {
            card: {
              className: cn(
                "relative w-full max-w-(--consent-banner-max-width) divide-y overflow-hidden rounded-2xl",
                "bg-popover text-popover-foreground shadow-popover ring ring-popover-border",
              ),
            },
            title: {
              className: "text-lg font-semibold text-foreground",
            },
            footer: {
              style: {
                "--consent-banner-footer-background-color": "transparent",
                "--consent-banner-footer-background-color-dark": "transparent",
              } as React.CSSProperties,
            },
          },
          description: {
            banner: {
              className: "text-sm text-muted-foreground",
            },
            dialog: {
              className: "text-sm text-muted-foreground",
            },
          },
          button: {
            primary: {
              className: buttonVariants({ variant: "default" }),
            },
            secondary: {
              className: buttonVariants({ variant: "secondary" }),
            },
          },
          dialog: {
            card: {
              style: {
                "--consent-dialog-card-radius": "1rem",
                "--consent-dialog-background-color": "var(--background)",
                "--consent-dialog-background-color-dark": "var(--background)",
                "--consent-dialog-border-color": "var(--border)",
                "--consent-dialog-border-color-dark": "var(--border)",
              } as React.CSSProperties,
              className:
                "rounded-2xl border-none bg-background shadow-popover ring ring-popover-border",
            },
            overlay: {
              className:
                "[--consent-dialog-overlay-background-color-dark:var(--color-black)]/50",
            },
            title: {
              className: "text-lg leading-none font-semibold text-foreground",
            },
          },
          manager: {
            footer: {
              style: {
                "--consent-dialog-stroke-color": "var(--border)",
                "--consent-dialog-stroke-color-dark": "var(--border)",
                "--consent-dialog-foreground-color": "var(--muted-foreground)",
                "--consent-dialog-foreground-color-dark":
                  "var(--muted-foreground)",
              } as React.CSSProperties,
            },
          },
          "accordion-item": {
            root: {
              className: "rounded-lg border",
            },
            trigger: {
              className: "flex items-center gap-3 pr-3",
            },
            content: {
              className:
                "overflow-hidden px-4 data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down",
            },
          },
          accordion: {
            header: {
              className: cn(
                "flex flex-1 items-center rounded-lg px-4 py-3 text-sm font-semibold text-foreground **:[svg]:hidden",
                "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
              ),
            },
            contentInner: {
              className: "pb-4 text-sm text-muted-foreground",
            },
          },
          switch: {
            root: {
              className: cn(
                "inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-all",
                "border border-transparent shadow-xs",
                "outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "data-[state=checked]:bg-primary data-[state=unchecked]:bg-input dark:data-[state=unchecked]:bg-input/80",
              ),
            },
            thumb: {
              className: cn(
                "pointer-events-none block size-4 rounded-full bg-background ring-0 transition-transform",
                "data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0 dark:data-[state=checked]:bg-primary-foreground dark:data-[state=unchecked]:bg-foreground",
              ),
            },
          },
        },
      }}
    >
      <ConsentBanner />
      <ConsentDialog />
      <PostHogConsentSync />
      {children}
    </ConsentRoot>
  );
}
