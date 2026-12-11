"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig } from "motion/react";
import { ColorSchemeToggle, LocaleSwitcher } from "./Switchers";
import { VercelTriangleIcon } from "./ui/icons";
import type { HeaderProps } from "../types";

export function Header({ dict, locale }: HeaderProps) {
  const nav = [
    { id: "about", href: "#about", label: dict.about.title },
    { id: "projects", href: "#projects", label: dict.projects.title },
    { id: "experience", href: "#experience", label: dict.experience.title },
    { id: "photos", href: "#photos", label: dict.photos.title.split(",")[0] },
    { id: "contact", href: "#contact", label: dict.contact.title },
  ];

  const [hovered, setHovered] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;
    const syncProgress = () => {
      raf = 0;
      const el = progressRef.current;
      if (!el) return;
      const max = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const ratio = Math.min(1, Math.max(0, window.scrollY / max));
      el.style.transform = `scaleX(${ratio})`;
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(syncProgress);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    syncProgress();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(entry.target.id === "top" ? null : entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: 0 },
    );
    for (const id of [
      "top",
      "about",
      "projects",
      "experience",
      "photos",
      "contact",
    ]) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) window.cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);

  const pillTarget = hovered ?? active;

  return (
    <MotionConfig reducedMotion="user">
      <header
        data-spec="Header · h-14 · fixed"
        className="fixed inset-x-0 top-0 z-50 border-b border-c-border backdrop-blur-md"
        style={{ background: "var(--c-header-bg)" }}
      >
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-md focus:bg-c-fg focus:px-3 focus:py-1.5 focus:text-sm focus:text-c-bg"
        >
          {dict.header.skipToContent}
        </a>

        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between border-x border-c-border px-5 sm:px-6">
          <a
            href="#top"
            aria-label={dict.system.scrollTop}
            className="group flex items-center gap-2 text-sm font-medium tracking-tight text-c-fg"
          >
            <VercelTriangleIcon
              size={14}
              className="transition-transform duration-200 group-hover:-translate-y-0.5"
            />
            <span
              aria-hidden
              className="font-light text-[var(--c-border-strong)] select-none"
            >
              /
            </span>
            <span className="font-semibold">Thomas Gendron</span>
          </a>

          <nav
            aria-label="Sections"
            onMouseLeave={() => setHovered(null)}
            className="hidden items-center gap-1 md:flex"
          >
            {nav.map((item) => {
              const isHighlighted = pillTarget === item.id;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={active === item.id ? "location" : undefined}
                  onMouseEnter={() => setHovered(item.id)}
                  className="c-radius-sm relative px-2.5 py-1.5 text-xs font-medium text-c-muted transition-colors hover:text-c-fg"
                >
                  {isHighlighted && (
                    <motion.span
                      layoutId="clean-nav-pill"
                      transition={{
                        type: "spring",
                        stiffness: 480,
                        damping: 36,
                      }}
                      className="c-radius-sm absolute inset-0 border border-c-border bg-[var(--c-card-elevated)]"
                      aria-hidden
                    />
                  )}
                  <span
                    className={
                      active === item.id
                        ? "relative z-10 text-c-fg"
                        : "relative z-10"
                    }
                  >
                    {item.label}
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ColorSchemeToggle locale={locale} />
            <LocaleSwitcher current={locale} />
          </div>
        </div>

        {/* Barre de progression 1px bleu-cyan collée sur la bordure inférieure */}
        <div
          aria-hidden
          data-preview-hide
          className="pointer-events-none mx-auto h-px max-w-5xl overflow-hidden"
        >
          <div
            ref={progressRef}
            className="h-full w-full origin-left will-change-transform"
            style={{
              transform: "scaleX(0)",
              background:
                "linear-gradient(90deg, var(--c-accent), var(--c-accent-2))",
            }}
          />
        </div>
      </header>
    </MotionConfig>
  );
}
