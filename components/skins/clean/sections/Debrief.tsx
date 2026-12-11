"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SectionShell } from "../SectionShell";
import { PreviewPin } from "../PreviewPin";
import { SparklesIcon } from "../ui/icons";
import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { useInViewOnce } from "@/lib/concierge/useInViewOnce";
import type { Dictionary, Locale } from "@/content/i18n";
import { cleanCopy } from "../copy";
import { pushCleanLog } from "../runtime";
import { cn } from "@/lib/cn";

export function Debrief({
  dict,
  locale,
}: {
  dict: Dictionary;
  locale: Locale;
}) {
  const copy = cleanCopy[locale].debrief;
  const { debrief, requestDebrief, snapshot } = useConcierge();
  const [seen, setSeen] = useState(false);
  const [tab, setTab] = useState<"text" | "json">("text");
  const [streamState, setStreamState] = useState<{
    source: string;
    count: number;
  }>({ source: "", count: 0 });
  const [schemeTick, setSchemeTick] = useState(0);
  const requestedLocaleRef = useRef<Locale | null>(null);
  const startedTextRef = useRef("");
  const loggedTextRef = useRef("");

  const handleEnter = useCallback(() => {
    setSeen(true);
    if (requestedLocaleRef.current !== locale) {
      requestedLocaleRef.current = locale;
      pushCleanLog("API", "POST /api/concierge (debrief)", "accent");
    }
    requestDebrief();
  }, [locale, requestDebrief]);

  const ref = useInViewOnce<HTMLDivElement>(handleEnter);

  const tokens = useMemo(
    () => (debrief.status === "done" ? debrief.text.split(/(\s+)/) : []),
    [debrief.status, debrief.text],
  );

  // Déclenche le streaming token par token une fois la section découverte ET le texte reçu
  useEffect(() => {
    if (!seen || debrief.status !== "done" || !debrief.text) return;
    if (startedTextRef.current === debrief.text) return;
    startedTextRef.current = debrief.text;

    const text = debrief.text;
    const total = tokens.length;

    const logDone = () => {
      if (loggedTextRef.current === text) return;
      loggedTextRef.current = text;
      const words = tokens.filter((t) => t.trim()).length;
      pushCleanLog("API", `200 OK · debrief (${words} words)`, "ok");
    };

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduced) {
      const id = window.setTimeout(() => {
        setStreamState({ source: text, count: total });
        logDone();
      }, 0);
      return () => {
        window.clearTimeout(id);
        startedTextRef.current = "";
      };
    }

    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setStreamState({ source: text, count: i });
      if (i >= total) {
        window.clearInterval(id);
        logDone();
      }
    }, 36);

    return () => {
      window.clearInterval(id);
      if (i < total) startedTextRef.current = "";
    };
  }, [seen, debrief.status, debrief.text, tokens]);

  // Maintient la vue JSON synchronisée si l'utilisateur bascule Clair/Sombre pendant qu'elle est ouverte
  useEffect(() => {
    if (tab !== "json") return;
    const observer = new MutationObserver(() => setSchemeTick((n) => n + 1));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-color-scheme"],
    });
    return () => observer.disconnect();
  }, [tab]);

  const visibleCount =
    streamState.source === debrief.text ? streamState.count : 0;
  const isStreaming =
    seen && debrief.status === "done" && visibleCount < tokens.length;
  const isDone =
    seen && debrief.status === "done" && visibleCount >= tokens.length;

  const displayedText =
    debrief.status === "done"
      ? visibleCount >= tokens.length
        ? debrief.text
        : tokens.slice(0, visibleCount).join("")
      : "";

  const statusText = !seen
    ? copy.waiting
    : isStreaming || debrief.status === "loading"
      ? copy.streaming
      : isDone
        ? copy.done
        : copy.waiting;

  const jsonPayload = useMemo(() => {
    if (tab !== "json") return "";
    void schemeTick;
    const snap = snapshot();
    return JSON.stringify(
      {
        ...snap,
        elapsedSeconds: Math.round(snap.elapsedSeconds),
        dwellSeconds: Math.round(snap.dwellSeconds),
        themeSeconds: Math.round(snap.themeSeconds),
        colorScheme:
          typeof document !== "undefined"
            ? (document.documentElement.dataset.colorScheme ?? "system")
            : "system",
      },
      null,
      2,
    );
  }, [tab, snapshot, schemeTick]);

  return (
    <SectionShell
      id="debrief"
      icon={<SparklesIcon size={17} />}
      number={dict.debrief.number}
      title={dict.debrief.title}
      spec="SectionShell#debrief · token-stream"
      pin={
        <PreviewPin
          noteKey="debrief"
          locale={locale}
          align="right"
          className="top-14 right-4 sm:top-16 sm:right-6"
        />
      }
    >
      <div
        ref={ref}
        className="c-radius max-w-2xl overflow-hidden border border-c-border bg-c-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-c-border bg-[var(--c-surface)] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 font-geist-m text-[11px] text-c-muted">
            <span
              className={cn(
                "size-1.5 rounded-full transition-colors",
                isDone
                  ? "bg-emerald-500"
                  : seen
                    ? "bg-c-accent"
                    : "bg-[var(--c-subtle)]",
              )}
            />
            <span>POST /api/concierge</span>
            <span className="text-[var(--c-border-strong)]">·</span>
            <span className={cn(isDone || isStreaming ? "text-c-fg" : "")}>
              {statusText}
            </span>
          </div>

          <div
            data-preview-hide
            className="inline-flex rounded border border-c-border bg-c-card p-0.5 font-geist-m text-[11px]"
          >
            <button
              type="button"
              aria-pressed={tab === "text"}
              onClick={() => setTab("text")}
              className={cn(
                "rounded px-2 py-0.5 transition-colors",
                tab === "text"
                  ? "bg-c-fg text-c-bg"
                  : "text-c-muted hover:text-c-fg",
              )}
            >
              {copy.tabText}
            </button>
            <button
              type="button"
              aria-pressed={tab === "json"}
              onClick={() => {
                setTab("json");
                pushCleanLog("DEBRIEF", "inspect snapshot() JSON", "info");
              }}
              className={cn(
                "rounded px-2 py-0.5 transition-colors",
                tab === "json"
                  ? "bg-c-fg text-c-bg"
                  : "text-c-muted hover:text-c-fg",
              )}
            >
              {copy.tabJson}
            </button>
          </div>
        </div>

        <div className="p-5">
          {tab === "text" ? (
            debrief.status === "done" ? (
              <p className="min-h-[4.5rem] text-[calc(15px*var(--c-font-scale,1))] leading-7 text-c-fg">
                {displayedText}
                {isStreaming && <span aria-hidden className="c-caret" />}
              </p>
            ) : (
              <p
                data-nosnippet
                className="min-h-[4.5rem] animate-pulse text-sm text-c-muted"
              >
                {dict.debrief.loading}
              </p>
            )
          ) : (
            <pre className="overflow-x-auto font-geist-m text-xs leading-6 text-c-muted">
              {jsonPayload}
            </pre>
          )}
        </div>
      </div>

      <p className="mt-4 text-xs text-c-muted">{dict.debrief.disclaimer}</p>
    </SectionShell>
  );
}
