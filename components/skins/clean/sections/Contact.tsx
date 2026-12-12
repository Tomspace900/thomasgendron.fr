"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type SVGProps,
} from "react";
import { SectionShell } from "../SectionShell";
import { ButtonLink, buttonClass } from "../ui/button";
import { AddToContacts } from "@/components/system/AddToContacts";
import {
  MailIcon,
  UserIcon,
  DownloadIcon,
  GithubIcon,
  LinkedinIcon,
  InstagramIcon,
  CopyIcon,
  CheckIcon,
} from "../ui/icons";
import type { PersonaData } from "../../types";
import type { Dictionary, Locale } from "@/content/i18n";
import { site } from "@/content/site";
import { cleanCopy } from "../copy";
import { pushCleanLog, updateSpotlightGroup } from "../runtime";

const PERSONA_ICON: Record<
  PersonaData["key"],
  ComponentType<SVGProps<SVGSVGElement> & { size?: number }>
> = {
  linkedin: LinkedinIcon,
  github: GithubIcon,
  instagram: InstagramIcon,
};

function fallbackCopyText(text: string): boolean {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "0";
  ta.style.left = "0";
  ta.style.opacity = "0";
  ta.style.fontSize = "16px";
  document.body.appendChild(ta);

  const selection = document.getSelection();
  const prevRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  try {
    ta.focus({ preventScroll: true });
    ta.select();
    ta.setSelectionRange(0, text.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    document.body.removeChild(ta);
    if (selection && prevRange) {
      selection.removeAllRanges();
      selection.addRange(prevRange);
    }
  }
}

export function Contact({
  dict,
  locale,
  personas,
  contactQr,
}: {
  dict: Dictionary;
  locale: Locale;
  personas: PersonaData[];
  contactQr: string | null;
}) {
  const copy = cleanCopy[locale].contact;
  const footerCopy = cleanCopy[locale].footer;
  const socialsRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const markCopied = () => {
    setCopied(true);
    pushCleanLog("CLIPBOARD", `copied ${site.email}`, "ok");
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyEmail = () => {
    const clip = navigator.clipboard;
    if (clip?.writeText) {
      clip
        .writeText(site.email)
        .then(markCopied)
        .catch(() => {
          if (fallbackCopyText(site.email)) markCopied();
        });
      return;
    }
    if (fallbackCopyText(site.email)) {
      markCopied();
    }
  };

  return (
    <>
      <SectionShell
        id="contact"
        icon={<MailIcon size={17} />}
        number={dict.contact.number}
        title={dict.contact.title}
        spec="SectionShell#contact · qr + spotlight"
      >
        <p className="-mt-4 max-w-lg text-sm leading-6 text-c-muted">
          {dict.contact.catch}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          {/* Split-button Email unifié : M'écrire | Copier -> Check (zéro doublon) */}
          <div className="c-radius-sm inline-flex h-10 overflow-hidden bg-c-fg text-c-bg">
            <a
              href={`mailto:${site.email}`}
              className="inline-flex items-center gap-2 px-4 text-sm font-medium transition-colors hover:bg-c-fg-hover focus-visible:outline-offset-[-2px]"
            >
              <MailIcon size={15} />
              {dict.contact.emailButton}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              title={`${copy.copyLabel} (${site.email})`}
              aria-label={copied ? copy.copiedLabel : copy.copyLabel}
              className="inline-flex items-center gap-1.5 border-l border-c-bg/20 px-3.5 font-geist-m text-xs transition-colors hover:bg-c-fg-hover focus-visible:outline-offset-[-2px]"
            >
              {copied ? (
                <>
                  <CheckIcon
                    size={14}
                    className="text-[var(--c-ok-inverted)]"
                  />
                  <span className="text-[var(--c-ok-inverted)]">
                    {copy.copiedLabel}
                  </span>
                </>
              ) : (
                <CopyIcon size={14} />
              )}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
              {copied ? `${copy.copiedLabel} : ${site.email}` : ""}
            </span>
          </div>

          <ButtonLink
            href={site.cvPath}
            download="Thomas_Gendron_CV_2026.pdf"
            variant="outline"
          >
            <DownloadIcon size={15} />
            {dict.contact.cvButton}
          </ButtonLink>

          {/* Carte QR au survol conservée et stylisée Geist (fond blanc scannable garanti) */}
          <AddToContacts
            locale={locale}
            qrSvg={contactQr}
            qrHint={dict.contact.qrHint}
            className={buttonClass("outline")}
            panelClassName="c-radius border border-[#d4d4d4] bg-white text-[#171717] shadow-2xl"
          >
            <UserIcon size={15} />
            {dict.contact.addContact}
          </AddToContacts>
        </div>

        <nav
          ref={socialsRef}
          aria-label={dict.contact.socialsLabel}
          data-spec="SocialGrid · 3col"
          onPointerMove={(e) => updateSpotlightGroup(socialsRef.current, e)}
          className="c-spot-group mt-8 grid gap-3 sm:grid-cols-3"
        >
          {personas.map((p) => {
            const Icon = PERSONA_ICON[p.key];
            return (
              <a
                key={p.key}
                href={p.href}
                target="_blank"
                rel="noreferrer"
                className="c-spot-card block"
              >
                <div className="c-spot-inner flex items-center justify-between gap-3 p-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <Icon size={18} className="shrink-0 text-c-fg" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-c-fg">{p.label}</p>
                      <p className="truncate text-xs text-c-muted">
                        {p.tagline}
                      </p>
                    </div>
                  </div>
                  <span aria-hidden className="shrink-0 text-xs text-c-muted">
                    ↗
                  </span>
                </div>
              </a>
            );
          })}
        </nav>

        <p className="c-radius-pill mt-8 inline-flex items-center gap-2 border border-c-border bg-[var(--c-surface)] px-3 py-1 text-xs font-medium text-c-muted">
          <span aria-hidden className="relative flex size-1.5">
            <span className="c-pulse-dot absolute inline-flex size-full rounded-full bg-emerald-500" />
            <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
          </span>
          {dict.contact.marquee}
        </p>
      </SectionShell>

      <footer
        data-spec="Footer · cdg1"
        className="c-section relative border-t border-c-border px-5 pt-8 pb-20 text-xs text-c-muted sm:px-6 min-[1120px]:pb-16"
      >
        <span aria-hidden className="c-cross -top-[6px] -left-[6px]" />
        <span aria-hidden className="c-cross -top-[6px] -right-[6px]" />
        <span aria-hidden className="c-section-beam -top-px" />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p>
            © {new Date().getFullYear()} - {dict.footer.credits}
          </p>
          <span className="inline-flex items-center gap-1.5 font-geist-m text-[11px] text-c-fg">
            <span aria-hidden className="size-1.5 rounded-full bg-emerald-500" />
            {footerCopy.status}
          </span>
        </div>
      </footer>
    </>
  );
}
