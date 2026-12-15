"use client";

import Link from "next/link";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Sponsor } from "@/data/sponsor-directory";
import { sponsorMessages } from "@/data/sponsor-messages";
import { localizedPath, type Locale } from "@/i18n/routes";
import { SponsorLogo } from "./sponsor-logo";
import styles from "./sponsors.module.css";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function listenForMotion(listener: () => void) {
  const media = window.matchMedia(reducedMotionQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

function motionPreference() {
  return window.matchMedia(reducedMotionQuery).matches;
}

function defaultMotionPreference() {
  return false;
}

export function SponsorMarquee({ locale, sponsors }: { locale: Locale; sponsors: Sponsor[] }) {
  const t = sponsorMessages(locale);
  const viewport = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLUListElement>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useSyncExternalStore(listenForMotion, motionPreference, defaultMotionPreference);
  const canLoop = sponsors.length > 1 && !reducedMotion;

  useEffect(() => {
    const strip = viewport.current;
    const group = first.current;
    if (!strip || !group || !canLoop || paused || hovered || focused) return;

    const speed = Number(getComputedStyle(strip).getPropertyValue("--sponsor-marquee-pixels-per-second"));
    let frame = 0;
    let visible = false;
    let length = group.offsetWidth;
    let last = 0;
    let remainder = 0;

    function tick(time: number) {
      if (!strip) return;
      if (last && length > strip.clientWidth) {
        remainder += Math.min(time - last, 50) * speed / 1000;
        const advance = Math.floor(remainder);
        if (advance) {
          strip.scrollLeft = (strip.scrollLeft + advance) % length;
          remainder -= advance;
        }
      }
      last = time;
      frame = requestAnimationFrame(tick);
    }

    function update() {
      if (visible && !document.hidden) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        last = 0;
      }
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const resize = new ResizeObserver(() => { length = group.offsetWidth; });
    intersection.observe(strip);
    resize.observe(group);
    document.addEventListener("visibilitychange", update);
    return () => {
      intersection.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", update);
      cancelAnimationFrame(frame);
    };
  }, [canLoop, paused, hovered, focused]);

  function items(duplicate: boolean) {
    return sponsors.map((sponsor) => {
      const name = sponsor.name ?? t.unidentified;
      const logo = <SponsorLogo sponsor={sponsor} name={name} missing={t.unknownLogo} decorative={duplicate} eager />;
      return <li key={sponsor.id} data-sponsor={sponsor.id}>
        {sponsor.websiteUrl
          ? <a href={sponsor.websiteUrl} aria-label={duplicate ? undefined : t.visit(name)} tabIndex={duplicate ? -1 : undefined}
              onMouseDown={duplicate ? (event) => event.preventDefault() : undefined}>{logo}</a>
          : logo}
      </li>;
    });
  }

  return (
    <section className={styles.marquee} aria-labelledby="sponsor-marquee-title">
      <div className={styles.marqueeHeader}>
        <h2 id="sponsor-marquee-title">{t.heading}</h2>
        <div className={styles.actions}>
          {canLoop && <button className="label" type="button" aria-label={paused ? t.play : t.pause} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
            {paused ? t.playLabel : t.pauseLabel}
          </button>}
          <Link className="label" href={localizedPath(locale, "sponsors")}>{t.directory}<ArrowUpRight size={15} aria-hidden /></Link>
        </div>
      </div>
      <div className={styles.rail} ref={viewport} role="group" aria-label={t.browse} tabIndex={0}
        onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={(event) => { if (event.pointerType === "touch") setPaused(true); }}
        onFocus={() => setFocused(true)}
        onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
        <div className={styles.track}>
          <ul className={styles.pass} ref={first}>{items(false)}</ul>
          {canLoop && <ul className={`${styles.pass} ${styles.duplicate}`} aria-hidden="true">{items(true)}</ul>}
        </div>
      </div>
    </section>
  );
}
