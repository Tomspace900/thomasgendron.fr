"use client";

import { useConcierge } from "@/lib/concierge/ConciergeContext";
import { useInViewOnce } from "@/lib/concierge/useInViewOnce";
import type { Dictionary } from "@/content/i18n";
import type { MarkdownMode } from "./modeStore";

export function Debrief({
  dict,
  mode,
}: {
  dict: Dictionary;
  mode: MarkdownMode;
}) {
  const { debrief, requestDebrief } = useConcierge();
  const ref = useInViewOnce<HTMLDivElement>(requestDebrief);

  if (mode === "rendered") {
    return (
      <div ref={ref} className="space-y-3">
        <blockquote className="border-l-2 border-[#d4cfc4] pl-4 text-[15px] leading-7 text-[#3b3934]">
          {debrief.status === "done" ? (
            <p>{debrief.text}</p>
          ) : (
            <p data-nosnippet className="animate-pulse text-[#858076]">
              {dict.debrief.loading}
            </p>
          )}
        </blockquote>
        <p className="font-geist-m text-xs text-[#858076]">
          {dict.debrief.disclaimer}
        </p>
      </div>
    );
  }

  return (
    <div ref={ref} className="space-y-2">
      <div className="text-[#3b3934]">
        <span aria-hidden className="text-[#9a958b] select-none">
          &gt;{" "}
        </span>
        {debrief.status === "done" ? (
          <span>{debrief.text}</span>
        ) : (
          <span data-nosnippet className="animate-pulse text-[#858076]">
            {dict.debrief.loading}
          </span>
        )}
      </div>
      <p className="text-xs text-[#858076]">
        &lt;!-- {dict.debrief.disclaimer} --&gt;
      </p>
    </div>
  );
}
