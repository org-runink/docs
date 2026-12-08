import * as Dialog from "@radix-ui/react-dialog";
import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronDown, Cookie } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  needsAnswer,
  onConsentChange,
  readChoice,
  saveChoices,
  type Choice,
  type Purpose,
} from "@/lib/consent";

const PURPOSES: Purpose[] = ["analytics"];
const EXTRA_PREFS_KEY = "runink_consent_preferences";
export const OPEN_COOKIE_SETTINGS_EVENT = "runink:open-cookie-settings";

type CategoryId = "necessary" | "functional" | "analytics" | "performance" | "advertisement";
type ToggleCategoryId = Exclude<CategoryId, "necessary">;
type CategoryChoices = Record<ToggleCategoryId, Choice>;

interface CategoryMeta {
  id: CategoryId;
  label: string;
  summary: string;
  details: string;
}

const CATEGORIES: CategoryMeta[] = [
  {
    id: "necessary",
    label: "Necessary",
    summary:
      "Necessary features are required to enable the basic features of this site, such as keeping each page on the same site version and remembering your consent preferences.",
    details:
      "Our hosting provider sets one strictly necessary cookie to keep each page you load on the same site version. It holds no information about you and expires within 7 days.",
  },
  {
    id: "functional",
    label: "Functional",
    summary:
      "Functional features help perform certain functionalities like sharing the content of the website, collecting feedback, and other third-party features.",
    details: "None currently active on this site.",
  },
  {
    id: "analytics",
    label: "Analytics",
    summary:
      "Analytics helps us understand how visitors interact with the website, including visits, clicks, and other actions.",
    details:
      "Google Analytics, loaded only if you accept. It sets _ga cookies and receives your IP address, and records pages visited, clicks, timings and errors. Declining means it is never loaded.",
  },
  {
    id: "performance",
    label: "Performance",
    summary:
      "Performance features are used to understand and analyse the key performance indexes of the website to help deliver a better user experience.",
    details: "None currently active on this site.",
  },
  {
    id: "advertisement",
    label: "Advertisement",
    summary:
      "Advertisement features are used to provide visitors with customised advertisements based on previously visited pages and to measure campaign effectiveness.",
    details: "None currently active on this site.",
  },
];

function readExtraChoice(key: "functional" | "performance"): Choice {
  try {
    const saved = JSON.parse(localStorage.getItem(EXTRA_PREFS_KEY) ?? "null") as Partial<
      Record<"functional" | "performance", Choice>
    > | null;
    return saved?.[key] === "granted" ? "granted" : "denied";
  } catch {
    return "denied";
  }
}

function writeExtraChoices(functional: Choice, performance: Choice) {
  try {
    localStorage.setItem(EXTRA_PREFS_KEY, JSON.stringify({ functional, performance }));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function requestCookieSettings() {
  window.dispatchEvent(new Event(OPEN_COOKIE_SETTINGS_EVENT));
}

export function CookieConsent() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const onPrivacyPage = pathname === "/privacy";
  const [open, setOpen] = useState(false);
  const [detailed, setDetailed] = useState(false);
  const [choices, setChoices] = useState<CategoryChoices>({
    functional: "denied",
    analytics: "denied",
    performance: "denied",
    advertisement: "denied",
  });
  const [privacyControl, setPrivacyControl] = useState(false);
  const [expanded, setExpanded] = useState<Record<CategoryId, boolean>>({
    necessary: false,
    functional: false,
    analytics: false,
    performance: false,
    advertisement: false,
  });
  const manuallyOpened = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const readCurrentChoices = (): CategoryChoices => ({
    functional: readExtraChoice("functional"),
    analytics: readChoice("analytics") ?? "denied",
    performance: readExtraChoice("performance"),
    advertisement: readChoice("advertising") ?? "denied",
  });

  useEffect(() => {
    const refresh = () => {
      const gpc =
        (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
      setPrivacyControl(gpc);
      setChoices(
        gpc
          ? { functional: "denied", analytics: "denied", performance: "denied", advertisement: "denied" }
          : readCurrentChoices(),
      );
    };
    const openSettings = () => {
      manuallyOpened.current = true;
      refresh();
      setDetailed(true);
      setOpen(true);
    };

    refresh();
    void needsAnswer(PURPOSES).then((needed) => {
      if (needed && !manuallyOpened.current) {
        setDetailed(false);
        setOpen(true);
      }
    });
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
    const unsubscribe = onConsentChange(refresh);
    return () => {
      window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const site = document.getElementById("site-content");
    const modalOpen = open && !onPrivacyPage;
    if (site) site.inert = modalOpen;
    if (modalOpen) document.body.style.overflow = "hidden";
    return () => {
      if (site) site.inert = false;
      document.body.style.overflow = "";
    };
  }, [open, onPrivacyPage]);

  useEffect(() => {
    if (!open || !onPrivacyPage) return;
    const panel = panelRef.current;
    if (!panel) return;
    const updatePadding = () => {
      document.body.style.paddingBottom = `${panel.getBoundingClientRect().height + 24}px`;
    };
    updatePadding();
    const observer = new ResizeObserver(updatePadding);
    observer.observe(panel);
    return () => {
      observer.disconnect();
      document.body.style.paddingBottom = "";
    };
  }, [open, onPrivacyPage, detailed]);

  const finish = (choice: Choice) => {
    saveChoices({ analytics: choice, advertising: choice });
    writeExtraChoices(choice, choice);
    setChoices({
      functional: choice,
      analytics: readChoice("analytics") ?? choice,
      performance: choice,
      advertisement: readChoice("advertising") ?? choice,
    });
    manuallyOpened.current = false;
    setOpen(false);
  };

  const savePreferences = () => {
    saveChoices({ analytics: choices.analytics, advertising: choices.advertisement });
    writeExtraChoices(choices.functional, choices.performance);
    setChoices(readCurrentChoices());
    manuallyOpened.current = false;
    setOpen(false);
  };

  const toggleExpanded = (id: CategoryId) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const privacyLink = (
    <Link to="/privacy" className="font-medium text-primary underline-offset-4 hover:underline">
      privacy policy
    </Link>
  );

  const actions = detailed ? (
    <div className="grid gap-2 border-t border-border pt-4 sm:grid-cols-3">
      <Button variant="outline" onClick={() => finish("denied")}>
        Reject All
      </Button>
      <Button variant="outline" onClick={savePreferences} disabled={privacyControl}>
        Save My Preferences
      </Button>
      <Button variant="outline" onClick={() => finish("granted")} disabled={privacyControl}>
        Accept All
      </Button>
    </div>
  ) : (
    <div className="space-y-3 border-t border-border pt-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <Button variant="outline" onClick={() => finish("denied")}>
          Reject all
        </Button>
        <Button variant="outline" onClick={() => finish("granted")}>
          Accept all
        </Button>
      </div>
      <Button variant="ghost" className="w-full" onClick={() => setDetailed(true)}>
        Cookie settings
      </Button>
    </div>
  );

  const card = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-border pb-4">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">
          {detailed ? "Customise Consent Preferences" : "Your privacy choices"}
        </h2>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto py-4">
        {detailed ? (
          <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p>
            We use essential and optional features to help you navigate efficiently and understand
            how the site is used. Basic visit statistics are counted without identifying you. Read
            our {privacyLink} for details.
          </p>
          <p>
            Necessary features are always active because they keep the site working. Optional
            categories are only enabled with your consent, and your choice is saved in this browser
            for 6 months after you reject and 12 months after you accept.
          </p>
          {privacyControl && (
            <p role="status" className="rounded-md bg-tone-info-wash p-3 text-tone-info">
              Your browser’s privacy signal applies, so optional choices are off and cannot be
              changed here.
            </p>
          )}
          <div className="divide-y divide-border rounded-lg border border-border bg-background">
            {CATEGORIES.map((category) => {
              const isOpen = expanded[category.id];
              return (
                <div key={category.id} className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center gap-2 text-left text-sm font-semibold text-foreground"
                      aria-expanded={isOpen}
                      onClick={() => toggleExpanded(category.id)}
                    >
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? "" : "-rotate-90"}`}
                      />
                      {category.label}
                    </button>
                    {category.id === "necessary" ? (
                      <span className="shrink-0 text-xs font-medium text-tone-ok">
                        Always Active
                      </span>
                    ) : (
                      <Switch
                        aria-label={`Allow ${category.label.toLowerCase()}`}
                        checked={choices[category.id] === "granted" && !privacyControl}
                        disabled={privacyControl}
                        onCheckedChange={(checked) =>
                          setChoices((prev) => ({
                            ...prev,
                            [category.id]: checked ? "granted" : "denied",
                          }))
                        }
                      />
                    )}
                  </div>
                  <p className="mt-2 pl-6 text-xs leading-relaxed text-muted-foreground">
                    {category.summary}
                  </p>
                  {isOpen && (
                    <div className="mt-2.5 ml-6 rounded-md bg-muted/60 px-3 py-2 text-xs leading-relaxed text-muted-foreground">
                      {category.details}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          </div>
        ) : (
          <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>We would like to measure which documentation pages people use.</p>
            <p>
              If you accept, Google Analytics sets cookies in your browser and receives your IP
              address. If you decline, it is never loaded and nothing about your visit leaves this
              site.
            </p>
            <p>
              We run no advertising. The documentation assistant stores nothing either way. Read
              our {privacyLink}.
            </p>
          </div>
        )}
      </div>
      <div className="shrink-0">{actions}</div>
    </div>
  );

  if (!open) {
    return (
      <div className="group fixed bottom-5 left-5 z-40 flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Cookie settings"
          title="Cookie settings"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-1 ring-border/40 transition-transform duration-150 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          onClick={() => {
            manuallyOpened.current = true;
            const gpc =
              (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl ===
              true;
            setPrivacyControl(gpc);
            setChoices(
              gpc
                ? {
                    functional: "denied",
                    analytics: "denied",
                    performance: "denied",
                    advertisement: "denied",
                  }
                : readCurrentChoices(),
            );
            setDetailed(true);
            setOpen(true);
          }}
        >
          <Cookie className="h-5 w-5" />
        </button>
        <span className="pointer-events-none select-none rounded-md border border-border bg-popover px-2.5 py-1 text-xs font-medium text-popover-foreground opacity-0 shadow-md transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100">
          Cookie settings
        </span>
      </div>
    );
  }

  if (onPrivacyPage) {
    return (
      <section
        aria-label="Cookie consent preferences"
        className="fixed bottom-0 left-1/2 z-50 w-[calc(100%-1rem)] max-w-2xl -translate-x-1/2"
      >
        <div
          ref={panelRef}
          className="flex max-h-[75dvh] flex-col rounded-t-xl border border-b-0 border-border bg-card p-5 text-card-foreground shadow-2xl sm:p-6"
        >
          {card}
        </div>
      </section>
    );
  }

  return (
    <Dialog.Root open modal>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/45 backdrop-blur-[2px]" />
        <Dialog.Content
          ref={panelRef}
          className="fixed left-1/2 top-1/2 z-50 flex max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-xl border border-border bg-card p-5 text-card-foreground shadow-2xl outline-none sm:p-6"
          onEscapeKeyDown={(event) => event.preventDefault()}
          onPointerDownOutside={(event) => event.preventDefault()}
          onInteractOutside={(event) => event.preventDefault()}
        >
          <Dialog.Title asChild>
            <span className="sr-only">Cookie consent preferences</span>
          </Dialog.Title>
          <Dialog.Description asChild>
            <span className="sr-only">
              Choose whether Runink Documentation may measure analytics actions.
            </span>
          </Dialog.Description>
          {card}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
